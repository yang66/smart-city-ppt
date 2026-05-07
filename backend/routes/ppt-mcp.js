/**
 * PowerPoint MCP 代理路由
 * 用于调用 PowerPoint MCP Server 的工具
 */

const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const multer = require('multer');
const Busboy = require('busboy');

// 文件上传配置 - 使用内存存储
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB
    }
});

// MCP Server 配置
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'http://localhost:8001';
const MCP_AGENT_PATH = path.join(__dirname, '../agents/ppt_mcp_integration.py');
const MCP_TEST_AGENT_PATH = path.join(__dirname, '../agents/ppt_mcp_integration_test.py');
const MCP_DIRECT_AGENT_PATH = path.join(__dirname, '../agents/ppt_generation_direct.py');

// 输出目录配置
const OUTPUT_DIR = path.join(__dirname, '../../output/ppt-mcp');

/**
 * 调用 MCP 工具
 */
router.post('/call-tool', async (req, res) => {
    try {
        const { tool_name, arguments } = req.body;

        console.log(`[MCP代理] 调用工具: ${tool_name}`);

        const response = await fetch(`${MCP_SERVER_URL}/tools/${tool_name}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ arguments })
        });

        if (!response.ok) {
            throw new Error(`MCP工具调用失败: ${response.status}`);
        }

        const result = await response.json();

        res.json({
            success: true,
            tool_name,
            result
        });

    } catch (error) {
        console.error('[MCP代理] 工具调用失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 生成完整PPT（使用 MCP）
 */
router.post('/generate-ppt', upload.single('pptTemplate'), async (req, res) => {
    try {
        let projectData = req.body;

        // 调试：打印接收到的数据类型和内容
        console.log('[MCP PPT生成] Content-Type:', req.get('Content-Type'));
        console.log('[MCP PPT生成] req.body keys:', Object.keys(req.body));
        console.log('[MCP PPT生成] return_content原始值:', req.body.return_content);

        // 如果有上传的PPT模板文件
        if (req.file) {
            console.log('[MCP PPT生成] 使用自定义PPT模板:', req.file.originalname);

            // 将内存中的buffer写入临时文件
            const tempDir = path.join(__dirname, '../../temp');
            await fs.mkdir(tempDir, { recursive: true });

            const tempPath = path.join(tempDir, `template_${Date.now()}_${req.file.originalname}`);
            await fs.writeFile(tempPath, req.file.buffer);
            console.log('[MCP PPT生成] 模板文件已写入:', tempPath);

            // 处理FormData中的JSON字段 - 检查是否需要解析
            if (typeof req.body.slideLayouts === 'string') {
                projectData.slideLayouts = JSON.parse(req.body.slideLayouts || '{}');
            }
            if (typeof req.body.slideImages === 'string') {
                projectData.slideImages = JSON.parse(req.body.slideImages || '{}');
            }

            projectData.customTemplatePath = tempPath;
            projectData.useCustomTemplate = true;
        } else if (projectData.useCustomTemplate === 'true' || projectData.useCustomTemplate === true) {
            projectData.useCustomTemplate = true;
        }

        console.log('[MCP PPT生成] 开始处理项目:', projectData.name);
        console.log('[MCP PPT生成] return_content参数值:', projectData.return_content, '类型:', typeof projectData.return_content);
        if (projectData.useCustomTemplate) {
            console.log('[MCP PPT生成] 使用自定义模板:', projectData.customTemplatePath || '未知');
        }

        // 确保输出目录存在
        await fs.mkdir(OUTPUT_DIR, { recursive: true });

        // 检查 MCP Server 是否在线
        let mcpOnline = false;
        try {
            const healthCheck = await fetch(`${MCP_SERVER_URL}/`, {
                method: 'GET',
                timeout: 2000
            });
            mcpOnline = healthCheck.ok;
            console.log('[MCP PPT生成] MCP Server 状态:', mcpOnline ? '在线' : '离线');
        } catch (error) {
            console.log('[MCP PPT生成] MCP Server 未运行，使用测试模式');
            mcpOnline = false;
        }

        // 选择使用哪个 agent
        let agentPath;
        let mode;
        const requestedTemplate = projectData.template_id;

        // 如果指定了模板且MCP Server在线，尝试使用MCP Server
        if (requestedTemplate && mcpOnline) {
            console.log(`[MCP PPT生成] 尝试使用MCP Server生成，模板: ${requestedTemplate}`);
            mode = 'mcp_full';
            agentPath = MCP_AGENT_PATH;

            // 传递模板ID到agent
            projectData.use_mcp_server = true;
            projectData.template_id = requestedTemplate;
        } else {
            // 使用直接生成模式（更可靠）
            agentPath = MCP_AGENT_PATH;  // ppt_mcp_integration.py 已经改为直接生成
            mode = 'direct_generation';
            console.log('[MCP PPT生成] 使用 python-pptx 直接生成模式');
        }

        // 调用 Python agent
        const result = await runMCPAgent(projectData, agentPath);

        if (result.success && result.file_path) {
            const fileName = path.basename(result.file_path);

            // 检查是否直接返回文件内容（用于自定义保存位置）
            console.log('[MCP PPT生成] 检查 return_content 参数:', projectData.return_content, '类型:', typeof projectData.return_content);
            if (projectData.return_content === 'true' || projectData.return_content === true) {
                console.log('[MCP PPT生成] ✅ 进入直接返回文件内容模式（不保存到服务器）');

                // 读取文件内容
                const fileBuffer = await fs.readFile(result.file_path);

                // 转换为base64
                const base64Content = fileBuffer.toString('base64');

                // 删除临时文件
                try {
                    await fs.unlink(result.file_path);
                    console.log('[MCP PPT生成] 已删除临时文件:', result.file_path);
                } catch (unlinkError) {
                    console.warn('[MCP PPT生成] 删除临时文件失败:', unlinkError.message);
                }

                // 返回base64内容
                res.json({
                    success: true,
                    fileName,
                    base64Content,
                    contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                    presentationId: result.presentation_id,
                    mode,
                    metadata: {
                        generatedAt: new Date().toISOString(),
                        tool: mode === 'mcp_full' ? 'PowerPoint MCP Server v2.0' : 'python-pptx (直接生成)',
                        project: projectData.name,
                        mcpServerOnline: mcpOnline,
                        slideCount: result.slide_count || 8
                    }
                });
            } else {
                // 返回文件信息（传统模式：保存到服务器）
                const publicPath = `/api/ppt-mcp/download/${fileName}`;

                res.json({
                    success: true,
                    fileName,
                    downloadUrl: publicPath,
                    presentationId: result.presentation_id,
                    mode,
                    metadata: {
                        generatedAt: new Date().toISOString(),
                        tool: mode === 'mcp_full' ? 'PowerPoint MCP Server v2.0' : 'python-pptx (直接生成)',
                        project: projectData.name,
                        mcpServerOnline: mcpOnline,
                        slideCount: result.slide_count || 8
                    }
                });
            }
        } else {
            throw new Error(result.error || 'PPT生成失败');
        }

    } catch (error) {
        console.error('[MCP PPT生成] 失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 下载生成的PPT文件
 */
router.get('/download/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(OUTPUT_DIR, filename);

        // 检查文件是否存在
        await fs.access(filePath);

        res.download(filePath, filename);

    } catch (error) {
        console.error('[MCP PPT下载] 失败:', error);
        res.status(404).json({
            success: false,
            error: '文件不存在或已被删除'
        });
    }
});

/**
 * 获取可用的幻灯片模板列表
 */
router.get('/templates', async (req, res) => {
    try {
        console.log('[MCP模板] 正在获取模板列表...');

        // 使用Python脚本获取模板列表
        const result = await runTemplateListScript();

        if (result.success && result.templates) {
            console.log(`[MCP模板] 成功获取 ${result.templates.length} 个模板`);
            res.json(result);
        } else {
            throw new Error('获取模板失败');
        }

    } catch (error) {
        console.error('[MCP模板] 获取失败:', error);

        // 如果失败，返回默认模板列表
        console.log('[MCP模板] 使用默认模板列表');
        res.json({
            success: true,
            templates: [
                {
                    id: 'basic',
                    name: '基础模板',
                    description: '简洁清晰，适合通用场景',
                    colors: { primary: '#4472C4', secondary: '#FFFFFF', accent: '#5B9BD5' },
                    style: '简约专业',
                    preview: '蓝色主题，白色背景'
                },
                {
                    id: 'business',
                    name: '商务模板',
                    description: '正式商务，企业汇报首选',
                    colors: { primary: '#2E5090', secondary: '#FFFFFF', accent: '#70AD47' },
                    style: '专业稳重',
                    preview: '深蓝主色，绿色点缀'
                },
                {
                    id: 'modern',
                    name: '现代模板',
                    description: '时尚现代，年轻活力',
                    colors: { primary: '#FF6F00', secondary: '#FFFFFF', accent: '#FFB74D' },
                    style: '时尚活力',
                    preview: '橙色主题，明亮活泼'
                },
                {
                    id: 'professional',
                    name: '专业模板',
                    description: '高端专业，商务演示',
                    colors: { primary: '#1F4E78', secondary: '#FFFFFF', accent: '#C55A11' },
                    style: '高端商务',
                    preview: '深蓝主色，橙黄强调'
                },
                {
                    id: 'elegant',
                    name: '优雅模板',
                    description: '优雅精致，艺术感强',
                    colors: { primary: '#7030A0', secondary: '#FFFFFF', accent: '#D67FBF' },
                    style: '优雅艺术',
                    preview: '紫色主调，柔和过渡'
                },
                {
                    id: 'creative',
                    name: '创意模板',
                    description: '创意无限，独特设计',
                    colors: { primary: '#E7E6E6', secondary: '#FFFFFF', accent: '#FF0000' },
                    style: '创意独特',
                    preview: '灰白背景，红色亮点'
                },
                {
                    id: 'minimal',
                    name: '极简模板',
                    description: '黑白简约，突出内容',
                    colors: { primary: '#000000', secondary: '#FFFFFF', accent: '#7F7F7F' },
                    style: '极简主义',
                    preview: '黑白灰，极简风格'
                },
                {
                    id: 'tech',
                    name: '科技模板',
                    description: '科技感强，IT互联网',
                    colors: { primary: '#0078D4', secondary: '#FFFFFF', accent: '#00BCF2' },
                    style: '科技未来',
                    preview: '科技蓝，清新明亮'
                },
                {
                    id: 'education',
                    name: '教育模板',
                    description: '教育培训，师生友好',
                    colors: { primary: '#008080', secondary: '#FFFFFF', accent: '#00B7B7' },
                    style: '教育亲和',
                    preview: '青色主题，清新自然'
                },
                {
                    id: 'marketing',
                    name: '营销模板',
                    description: '营销推广，吸引眼球',
                    colors: { primary: '#FF0000', secondary: '#FFFFFF', accent: '#FFC000' },
                    style: '营销吸睛',
                    preview: '红黄配色，高对比度'
                }
            ]
        });
    }
});

/**
 * 运行模板列表脚本
 */
async function runTemplateListScript() {
    const scriptPath = path.join(__dirname, '../agents/list_mcp_templates.py');

    return new Promise((resolve, reject) => {
        const python = spawn('python', [scriptPath], {
            cwd: path.dirname(scriptPath),
            stdio: ['pipe', 'pipe', 'pipe']
        });

        let stdout = '';
        let stderr = '';

        python.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        python.stderr.on('data', (data) => {
            stderr += data.toString();
        });

        python.on('close', (code) => {
            if (code !== 0) {
                console.error('[MCP模板] 脚本执行失败:', stderr);
                reject(new Error('脚本执行失败'));
                return;
            }

            try {
                const result = JSON.parse(stdout);
                resolve(result);
            } catch (e) {
                reject(new Error('解析输出失败'));
            }
        });

        // 超时处理
        const timeout = setTimeout(() => {
            python.kill();
            reject(new Error('获取模板超时'));
        }, 10000);
    });
}

/**
 * 检查 MCP Server 状态
 */
router.get('/status', async (req, res) => {
    try {
        const response = await fetch(`${MCP_SERVER_URL}/`, {
            method: 'GET',
            timeout: 3000
        });

        const isOnline = response.ok;

        res.json({
            success: true,
            online: isOnline,
            url: MCP_SERVER_URL,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        res.json({
            success: true,
            online: false,
            url: MCP_SERVER_URL,
            error: error.message
        });
    }
});

/**
 * 分析PPT模板（绕过multer，直接处理）
 */
router.post('/analyze-template', async (req, res) => {
    try {
        console.log('[PPT模板] 收到分析请求');

        // 使用原始流处理文件上传，绕过express-fileupload和multer
        const busboy = Busboy({
            headers: req.headers,
            limits: {
                fileSize: 50 * 1024 * 1024 // 50MB
            },
            defCharset: 'utf8',
            preservePath: false
        });

        const files = [];
        let fileCount = 0;

        // 监听文件
        busboy.on('file', (fieldname, file, filename, encoding, mimetype) => {
            // 处理文件名编码 - 尝试修复中文乱码
            let decodedFilename = filename;

            // 确保 filename 是字符串类型
            if (filename && typeof filename === 'string') {
                // 如果文件名看起来像乱码（包含特殊字符），尝试修复
                if (filename.includes('?')) {
                    try {
                        // 尝试将 Latin-1 解码为 UTF-8
                        const latin1Buffer = Buffer.from(filename, 'latin1');
                        decodedFilename = latin1Buffer.toString('utf8');
                        console.log(`[PPT模板] 文件名编码修复: ${filename} -> ${decodedFilename}`);
                    } catch (e) {
                        console.log(`[PPT模板] 文件名编码修复失败，使用原始文件名: ${filename}`);
                        decodedFilename = filename;
                    }
                }
            } else if (filename) {
                // 如果不是字符串，转换为字符串
                decodedFilename = String(filename);
            }

            console.log(`[PPT模板] 接收到文件: ${decodedFilename}`);
            fileCount++;

            const chunks = [];

            file.on('data', (data) => {
                chunks.push(data);
            });

            file.on('end', () => {
                const buffer = Buffer.concat(chunks);
                files.push({
                    fieldname,
                    filename: decodedFilename,
                    buffer,
                    mimetype,
                    size: buffer.length
                });
                console.log(`[PPT模板] 文件读取完成: ${decodedFilename}, 大小: ${buffer.length}`);
            });
        });

        // 处理完成
        busboy.on('finish', async () => {
            try {
                if (files.length === 0) {
                    console.log('[PPT模板] 错误: 未找到文件');
                    return res.status(400).json({
                        success: false,
                        error: '请上传PPT模板文件'
                    });
                }

                const pptFile = files[0];
                console.log(`[PPT模板] 开始分析模板: ${pptFile.filename}`);

                // 写入临时文件
                const tempDir = path.join(__dirname, '../../temp');
                await fs.mkdir(tempDir, { recursive: true });

                const tempPath = path.join(tempDir, `template_${Date.now()}_${pptFile.filename}`);
                await fs.writeFile(tempPath, pptFile.buffer);
                console.log(`[PPT模板] 临时文件已写入: ${tempPath}`);

                // 调用Python脚本分析模板
                const analyzeScript = path.join(__dirname, '../agents/analyze_ppt_template.py');

                const result = await new Promise((resolve, reject) => {
                    const python = spawn('python', [analyzeScript, tempPath], {
                        cwd: path.dirname(analyzeScript),
                        env: {
                            ...process.env,
                            PYTHONIOENCODING: 'utf-8'
                        }
                    });

                    let stdout = '';
                    let stderr = '';

                    python.stdout.on('data', (data) => {
                        const chunk = data.toString();
                        stdout += chunk;
                        console.log('[PPT模板] Python stdout:', chunk);
                    });

                    python.stderr.on('data', (data) => {
                        const chunk = data.toString();
                        stderr += chunk;
                        console.error('[PPT模板] Python stderr:', chunk);
                    });

                    python.on('close', (code) => {
                        console.log(`[PPT模板] Python进程退出，代码: ${code}`);
                        if (code !== 0) {
                            console.error('[PPT模板] 脚本执行失败:', stderr);
                            reject(new Error(stderr));
                        } else {
                            try {
                                const result = JSON.parse(stdout);
                                resolve(result);
                            } catch (e) {
                                reject(new Error('解析脚本输出失败'));
                            }
                        }
                    });

                    python.on('error', (err) => {
                        reject(err);
                    });
                });

                // 删除临时文件
                await fs.unlink(tempPath).catch(() => {});

                if (!result.success) {
                    return res.status(500).json(result);
                }

                res.json(result);

            } catch (error) {
                console.error('[PPT模板] 处理失败:', error);
                res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        });

        // 错误处理
        busboy.on('error', (err) => {
            console.error('[PPT模板] Busboy错误:', err);
            res.status(500).json({
                success: false,
                error: `文件上传失败: ${err.message}`
            });
        });

        // 将请求管道传递给busboy
        req.pipe(busboy);

    } catch (error) {
        console.error('[PPT模板] 分析失败:', error);
        console.error('[PPT模板] 错误堆栈:', error.stack);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 运行 MCP Python Agent
 */
async function runMCPAgent(projectData, agentPath = MCP_AGENT_PATH) {
    return new Promise((resolve, reject) => {
        const python = spawn('python', [agentPath], {
            cwd: path.dirname(agentPath),
            env: {
                ...process.env,
                MCP_SERVER_URL,
                PYTHONIOENCODING: 'utf-8'
            }
        });

        let stdout = '';
        let stderr = '';

        // 输入数据
        python.stdin.write(JSON.stringify(projectData));
        python.stdin.end();

        // 读取输出
        python.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        python.stderr.on('data', (data) => {
            stderr += data.toString();
            console.log('[MCP Agent]', data.toString());
        });

        // 处理完成
        python.on('close', (code) => {
            if (code !== 0) {
                reject(new Error(`Agent退出码: ${code}, 错误: ${stderr}`));
                return;
            }

            try {
                const result = JSON.parse(stdout);
                resolve(result);
            } catch (error) {
                reject(new Error(`解析Agent输出失败: ${error.message}`));
            }
        });

        // 超时处理
        setTimeout(() => {
            python.kill();
            reject(new Error('Agent执行超时 (120秒)'));
        }, 120000);
    });
}

module.exports = router;
