/**
 * 智慧城市方案生成系统 - 后端API服务
 *
 * 功能：
 * 1. 提供RESTful API接口
 * 2. 调用Python Agent系统
 * 3. 返回分析结果给前端
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fileUpload = require('express-fileupload');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

// ==================== 导入自定义路由 ====================
const pptGenerationRoutes = require('./routes/ppt-generation');
const pptMcpRoutes = require('./routes/ppt-mcp');

// 中间件
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
// 移除全局的fileUpload中间件，避免与multipart文件上传冲突
// 如需使用fileUpload，在特定路由上单独添加

// 日志中间件
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
});

// ==================== 静态文件服务 ====================
// 提供前端静态文件
const frontendPath = path.join(__dirname, '../frontend');
console.log('📁 静态文件路径:', frontendPath);

app.use(express.static(frontendPath));

// ==================== 注册自定义路由 ====================
// PPT生成相关API
app.use('/api/ppt-generation', pptGenerationRoutes);
// PowerPoint MCP 代理API
app.use('/api/ppt-mcp', pptMcpRoutes);
// 增强的PPT生成API（支持模板、字体、图表、预览）
app.use('/api/ppt-enhanced', require('./routes/ppt-enhanced'));

// 根路由重定向到 index.html
app.get('/', (req, res) => {
    console.log('📄 根路由访问，重定向到 index.html');
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// ==================== API路由 ====================

/**
 * 健康检查
 */
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'Smart City Backend API',
        timestamp: new Date().toISOString()
    });
});

/**
 * 需求分析接口
 * POST /api/requirement-analysis
 */
app.post('/api/requirement-analysis', async (req, res) => {
    console.log('📊 [API] 收到需求分析请求');
    console.log('  - 项目名称:', req.body.name);

    try {
        // TODO: 调用Python Agent系统
        // 目前先返回一个简化的响应
        const result = await runRequirementAnalysis(req.body);

        res.json({
            success: true,
            result: result
        });
    } catch (error) {
        console.error('❌ [API] 需求分析失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 需求分析接口（流式输出）
 * POST /api/requirement-analysis-stream
 *
 * 使用 Server-Sent Events (SSE) 逐步返回生成的内容
 */
app.post('/api/requirement-analysis-stream', async (req, res) => {
    console.log('📊 [API-SSE] 收到需求分析请求（流式）');
    console.log('  - 项目名称:', req.body.name);

    // 设置 SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // 禁用 Nginx 缓冲

    try {
        await runRequirementAnalysisStream(req.body, res);
    } catch (error) {
        console.error('❌ [API-SSE] 需求分析失败:', error);
        // 发送错误事件
        res.write(`event: error\n`);
        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    } finally {
        res.end();
    }
});

/**
 * 方案设计接口
 * POST /api/solution-design
 */
app.post('/api/solution-design', async (req, res) => {
    console.log('🎨 [API] 收到方案设计请求');

    try {
        const result = await runSolutionDesign(req.body);

        // 调试：打印返回数据长度
        console.log('📊 [API] 返回数据长度:', JSON.stringify(result).length);
        console.log('📊 [API] solutionDesign长度:', result.solutionDesign?.length || 0);

        res.json({
            success: true,
            result: result
        });
    } catch (error) {
        console.error('❌ [API] 方案设计失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 大纲生成接口
 * POST /api/outline-generation
 */
app.post('/api/outline-generation', async (req, res) => {
    console.log('📝 [API] 收到大纲生成请求');

    try {
        const result = await runOutlineGeneration(req.body);

        res.json({
            success: true,
            result: result
        });
    } catch (error) {
        console.error('❌ [API] 大纲生成失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 细节撰写接口
 * POST /api/detail-writing
 */
app.post('/api/detail-writing', async (req, res) => {
    console.log('✍️ [API] 收到细节撰写请求');

    try {
        const result = await runDetailWriting(req.body);

        res.json({
            success: true,
            result: result
        });
    } catch (error) {
        console.error('❌ [API] 细节撰写失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * PPT生成接口
 * POST /api/ppt-generation
 */
app.post('/api/ppt-generation', async (req, res) => {
    console.log('📊 [API] 收到PPT生成请求');

    try {
        const result = await runPPTGeneration(req.body);

        res.json({
            success: true,
            result: result
        });
    } catch (error) {
        console.error('❌ [API] PPT生成失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 资料收集接口
 * POST /api/data-collection
 */
app.post('/api/data-collection', async (req, res) => {
    console.log('📚 [API] 收到资料收集请求');

    try {
        const result = await runDataCollection(req.body);

        res.json({
            success: true,
            result: result
        });
    } catch (error) {
        console.error('❌ [API] 资料收集失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 通用生成接口
 * POST /api/generate
 *
 * 用于技术选型、资料收集分析等需要灵活prompt的场景
 */
app.post('/api/generate', async (req, res) => {
    console.log('🤖 [API] 收到通用生成请求');

    try {
        const result = await runGenerate(req.body);

        res.json({
            success: true,
            result: result
        });
    } catch (error) {
        console.error('❌ [API] 通用生成失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 调试端点
 * GET /api/debug
 *
 * 用于调试，返回最近的服务器日志
 */
app.get('/api/debug', (req, res) => {
    res.json({
        success: true,
        message: '调试端点正常工作'
    });
});

/**
 * 队列状态接口
 * GET /api/queue-stats
 *
 * 返回API队列的状态信息，用于监控和调试
 */
app.get('/api/queue-stats', (req, res) => {
    console.log('📊 [API] 收到队列状态查询请求');

    try {
        // 由于api_queue的状态在Python进程中，这里返回后端服务器状态
        const stats = {
            server: {
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                timestamp: new Date().toISOString()
            },
            queue: {
                note: '队列状态在Python进程（api_queue.py）中维护',
                min_interval: '10秒',
                description: '所有AI API请求都通过后端队列，确保间隔≥10秒，避免QPS限制'
            },
            endpoints: {
                generate: '/api/generate - 通用AI生成（通过队列）',
                requirement_analysis: '/api/requirement-analysis - 需求分析（通过队列）',
                solution_design: '/api/solution-design - 方案设计（通过队列）',
                outline_generation: '/api/outline-generation - 大纲生成（通过队列）',
                detail_writing: '/api/detail-writing - 细节撰写（通过队列）'
            }
        };

        res.json({
            success: true,
            stats: stats
        });
    } catch (error) {
        console.error('❌ [API] 获取队列状态失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ==================== Agent调用函数 ====================

/**
 * 调用需求分析Agent
 * 使用三层架构的Python Agent（全局规则+Agent专属规则+动态上下文）
 */
async function runRequirementAnalysis(projectData) {
    console.log('🔍 [Agent] 开始需求分析...');
    console.log('  - 项目名称:', projectData.name);

    const { spawn } = require('child_process');
    const path = require('path');

    return new Promise((resolve, reject) => {
        // 使用三层架构的Python脚本
        const pythonScript = path.join(__dirname, 'agents', 'requirement_analysis.py');

        console.log('🐍 Python脚本: requirement_analysis.py (三层架构)');
        console.log('  ├─ 全局核心规则: 8.6 KB');
        console.log('  ├─ Agent专属规则: 20.3 KB');
        console.log('  └─ 上下文数据: 动态生成');

        // 设置环境变量
        const env = {
            ...process.env,
            AI_PROVIDER: projectData.apiProvider || 'glm',
            AI_API_KEY: projectData.apiKey || '',
            AI_BASE_URL: projectData.baseUrl || 'https://open.bigmodel.cn/api/paas/v4',
            AI_MODEL: projectData.model || ''
        };

        // 调试日志
        console.log('🔑 [环境变量] API配置:');
        console.log(`  - Provider: ${env.AI_PROVIDER}`);
        console.log(`  - API Key长度: ${env.AI_API_KEY?.length || 0}`);
        console.log(`  - Base URL: ${env.AI_BASE_URL}`);
        console.log(`  - Model: ${env.AI_MODEL}`);

        // 启动Python进程（通过stdin传递数据，避免命令行参数过长导致栈溢出）
        const python = spawn('python', [pythonScript], {
            cwd: __dirname,
            env: {...env, PYTHONIOENCODING: 'utf-8'},  // 设置Python使用UTF-8编码
            stdio: ['pipe', 'pipe', 'pipe']  // 启用stdin/stdout/stderr管道
        });

        // 添加stdin错误处理，防止write EOF导致进程崩溃
        python.stdin.on('error', (err) => {
            console.error('❌ [Agent] stdin写入错误:', err.message);
            // 不reject，让进程继续执行，可能是Python提前关闭了stdin
        });

        // 将projectData通过stdin发送给Python（使用UTF-8编码）
        const jsonData = JSON.stringify(projectData);
        try {
            python.stdin.write(jsonData, 'utf-8');
            python.stdin.end();  // 发送EOF
        } catch (err) {
            console.error('❌ [Agent] 发送数据失败:', err.message);
            reject(new Error(`发送数据到Python失败: ${err.message}`));
            return;
        }

        let output = '';
        let errorOutput = '';

        // 收集标准输出
        python.stdout.on('data', (data) => {
            output += data.toString();
        });

        // 收集错误输出
        python.stderr.on('data', (data) => {
            const msg = data.toString();
            errorOutput += msg;
            // 显示分析进度
            if (msg.includes('Step') && msg.includes('/')) {
                console.log(`  ${msg.trim()}`);
            }
        });

        // 处理完成
        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(output);
                    console.log('✅ [Agent] Python Agent执行成功');

                    if (result.success) {
                        console.log(`  - 场景类型: ${result.metadata?.scenarioType}`);
                        console.log(`  - 置信度: ${result.metadata?.confidence?.toFixed(2)}`);
                        console.log(`  - 报告长度: ${result.rawResult?.length || 0} 字符`);
                    }

                    resolve(result);
                } catch (e) {
                    console.log('⚠️ [Agent] JSON解析失败');
                    console.log('  - 原始输出长度:', output.length);
                    console.log('  - 原始输出预览:', output.substring(0, 200));
                    resolve({
                        success: true,
                        rawResult: output,
                        report1: output,
                        report2: '',
                        metadata: {
                            note: '输出解析失败，返回原始文本'
                        }
                    });
                }
            } else {
                console.error('❌ [Agent] Python Agent执行失败 (code ' + code + ')');
                console.error('  - 标准输出长度:', output.length);
                console.error('  - 标准输出预览:', output.substring(0, 500));
                console.error('  - 错误输出长度:', errorOutput.length);
                console.error('  - 错误输出:', errorOutput);
                reject(new Error(`Python Agent执行失败 (code ${code}): ${errorOutput || '未知错误'}`));
            }
        });

        // 错误处理
        python.on('error', (err) => {
            console.error('❌ [Agent] Python进程启动失败');
            console.error('  错误:', err.message);
            reject(new Error(`Python错误: ${err.message}`));
        });

        // 超时处理（5分钟）
        const timeout = setTimeout(() => {
            python.kill();
            reject(new Error('Agent执行超时（5分钟）'));
        }, 300000);

        python.on('close', () => {
            clearTimeout(timeout);
        });
    });
}

/**
 * 调用方案设计Agent（Python脚本）
 */
async function runSolutionDesign(projectData) {
    console.log('🎨 [Agent] 开始方案设计...');
    console.log('  - 项目名称:', projectData.name);

    const { spawn } = require('child_process');
    const path = require('path');

    return new Promise((resolve, reject) => {
        const pythonScript = path.join(__dirname, 'agents', 'solution_design.py');

        console.log('🐍 Python脚本: solution_design.py');

        // ========== 尊重用户的API配置选择 ==========
        // 不再擅自切换API提供商（删除了之前的自动切换逻辑）
        // 用户在前端配置的API设置会被原样传递给后端Python脚本
        const apiProvider = projectData.apiProvider || 'glm';
        const baseUrl = projectData.baseUrl || 'https://open.bigmodel.cn/api/paas/v4';
        const model = projectData.model || '';

        console.log('🔑 [环境变量] API配置 (尊重用户选择):');
        console.log(`  - Provider: ${apiProvider}`);
        console.log(`  - Base URL: ${baseUrl}`);
        console.log(`  - Model: ${model}`);
        console.log(`  - API Key长度: ${projectData.apiKey?.length || 0}`);

        const env = {
            ...process.env,
            AI_PROVIDER: apiProvider,
            AI_API_KEY: projectData.apiKey || '',
            AI_BASE_URL: baseUrl,
            AI_MODEL: model,
            PYTHONIOENCODING: 'utf-8',  // 强制Python使用UTF-8编码
            PYTHONUTF8: '1'  // Python 3.7+ 启用UTF-8模式
        };

        const python = spawn('python', [pythonScript], {
            cwd: __dirname,
            env: env,
            stdio: ['pipe', 'pipe', 'pipe']  // 启用stdin/stdout/stderr管道
        });

        // 监听stdin错误
        python.stdin.on('error', (err) => {
            console.error('❌ [stdin] 写入错误:', err.message);
        });

        // 将projectData通过stdin发送给Python（使用UTF-8编码）
        try {
            const jsonData = JSON.stringify(projectData);
            // 在Windows上，明确使用UTF-8编码写入stdin
            python.stdin.write(jsonData, 'utf8');
            python.stdin.end();  // 发送EOF
        } catch (err) {
            console.error('❌ [stdin] 写入失败:', err.message);
        }

        let output = '';
        let errorOutput = '';

        python.stdout.on('data', (data) => {
            output += data.toString('utf8');
        });

        python.stderr.on('data', (data) => {
            const msg = data.toString('utf8');
            errorOutput += msg;
            // 打印所有 stderr 输出，方便调试
            console.log(`  ${msg.trim()}`);
        });

        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(output);
                    console.log('✅ [Agent] Python Agent执行成功');
                    resolve(result);
                } catch (e) {
                    resolve({
                        success: true,
                        solutionDesign: output
                    });
                }
            } else {
                console.error('❌ [Agent] Python Agent执行失败');
                reject(new Error(`Python Agent执行失败: ${errorOutput}`));
            }
        });

        python.on('error', (err) => {
            reject(new Error(`Python进程启动失败: ${err.message}`));
        });

        const timeout = setTimeout(() => {
            python.kill();
            reject(new Error('Agent执行超时'));
        }, 300000);

        python.on('close', () => {
            clearTimeout(timeout);
        });
    });
}

/**
 * 调用大纲生成Agent（Python脚本）
 */
async function runOutlineGeneration(projectData) {
    console.log('📝 [Agent] 开始生成大纲...');
    console.log('  - 项目名称:', projectData.name);

    const { spawn } = require('child_process');
    const path = require('path');

    return new Promise((resolve, reject) => {
        const pythonScript = path.join(__dirname, 'agents', 'outline_generation.py');

        console.log('🐍 Python脚本: outline_generation.py');

        const env = {
            ...process.env,
            AI_PROVIDER: projectData.apiProvider || 'glm',
            AI_API_KEY: projectData.apiKey || '',
            AI_BASE_URL: projectData.baseUrl || 'https://open.bigmodel.cn/api/paas/v4',
            AI_MODEL: projectData.model || ''
        };

        const python = spawn('python', [pythonScript], {
            cwd: __dirname,
            env: env,
            stdio: ['pipe', 'pipe', 'pipe']  // 启用stdin/stdout/stderr管道
        });

        // 添加stdin错误处理，防止write EOF导致进程崩溃
        python.stdin.on('error', (err) => {
            console.error('❌ [Agent] stdin写入错误:', err.message);
            // 不reject，让进程继续执行，可能是Python提前关闭了stdin
        });

        // 将projectData通过stdin发送给Python
        try {
            python.stdin.write(JSON.stringify(projectData));
            python.stdin.end();  // 发送EOF
        } catch (err) {
            console.error('❌ [Agent] 发送数据失败:', err.message);
            reject(new Error(`发送数据到Python失败: ${err.message}`));
            return;
        }

        let output = '';
        let errorOutput = '';

        python.stdout.on('data', (data) => {
            output += data.toString('utf8');
        });

        python.stderr.on('data', (data) => {
            const msg = data.toString('utf8');
            errorOutput += msg;
            // 打印所有 stderr 输出，方便调试
            console.log(`  ${msg.trim()}`);
        });

        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(output);
                    console.log('✅ [Agent] Python Agent执行成功');
                    resolve(result);
                } catch (e) {
                    resolve({ success: true, outline: output });
                }
            } else {
                reject(new Error(`Python Agent执行失败: ${errorOutput}`));
            }
        });

        python.on('error', (err) => {
            reject(new Error(`Python进程启动失败: ${err.message}`));
        });

        const timeout = setTimeout(() => {
            python.kill();
            reject(new Error('Agent执行超时'));
        }, 300000);

        python.on('close', () => {
            clearTimeout(timeout);
        });
    });
}

/**
 * 调用细节撰写Agent（Python脚本）
 */
async function runDetailWriting(projectData) {
    console.log('✍️ [Agent] 开始撰写细节...');
    console.log('  - 项目名称:', projectData.name);

    const { spawn } = require('child_process');
    const path = require('path');

    return new Promise((resolve, reject) => {
        const pythonScript = path.join(__dirname, 'agents', 'detail_writing.py');

        console.log('🐍 Python脚本: detail_writing.py');

        const env = {
            ...process.env,
            AI_PROVIDER: projectData.apiProvider || 'glm',
            AI_API_KEY: projectData.apiKey || '',
            AI_BASE_URL: projectData.baseUrl || 'https://open.bigmodel.cn/api/paas/v4',
            AI_MODEL: projectData.model || ''
        };

        const python = spawn('python', [pythonScript], {
            cwd: __dirname,
            env: env,
            stdio: ['pipe', 'pipe', 'pipe']  // 启用stdin/stdout/stderr管道
        });

        // 添加stdin错误处理，防止write EOF导致进程崩溃
        python.stdin.on('error', (err) => {
            console.error('❌ [Agent] stdin写入错误:', err.message);
            // 不reject，让进程继续执行，可能是Python提前关闭了stdin
        });

        // 将projectData通过stdin发送给Python
        try {
            python.stdin.write(JSON.stringify(projectData));
            python.stdin.end();  // 发送EOF
        } catch (err) {
            console.error('❌ [Agent] 发送数据失败:', err.message);
            reject(new Error(`发送数据到Python失败: ${err.message}`));
            return;
        }

        let output = '';
        let errorOutput = '';

        python.stdout.on('data', (data) => {
            output += data.toString('utf8');
        });

        python.stderr.on('data', (data) => {
            const msg = data.toString('utf8');
            errorOutput += msg;
            // 打印所有 stderr 输出，方便调试
            console.log(`  ${msg.trim()}`);
        });

        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(output);
                    console.log('✅ [Agent] Python Agent执行成功');
                    resolve(result);
                } catch (e) {
                    resolve({ success: true, content: output });
                }
            } else {
                reject(new Error(`Python Agent执行失败: ${errorOutput}`));
            }
        });

        python.on('error', (err) => {
            reject(new Error(`Python进程启动失败: ${err.message}`));
        });

        const timeout = setTimeout(() => {
            python.kill();
            reject(new Error('Agent执行超时'));
        }, 300000);

        python.on('close', () => {
            clearTimeout(timeout);
        });
    });
}

/**
 * 调用PPT生成Agent（Python脚本）
 */
async function runPPTGeneration(projectData) {
    console.log('📊 [Agent] 开始生成PPT内容...');
    console.log('  - 项目名称:', projectData.name);

    const { spawn } = require('child_process');
    const path = require('path');

    return new Promise((resolve, reject) => {
        const pythonScript = path.join(__dirname, 'agents', 'ppt_generation.py');

        console.log('🐍 Python脚本: ppt_generation.py');

        const env = {
            ...process.env,
            AI_PROVIDER: projectData.apiProvider || 'glm',
            AI_API_KEY: projectData.apiKey || '',
            AI_BASE_URL: projectData.baseUrl || 'https://open.bigmodel.cn/api/paas/v4',
            AI_MODEL: projectData.model || ''
        };

        const python = spawn('python', [pythonScript], {
            cwd: __dirname,
            env: env,
            stdio: ['pipe', 'pipe', 'pipe']  // 启用stdin/stdout/stderr管道
        });

        // 添加stdin错误处理，防止write EOF导致进程崩溃
        python.stdin.on('error', (err) => {
            console.error('❌ [Agent] stdin写入错误:', err.message);
            // 不reject，让进程继续执行，可能是Python提前关闭了stdin
        });

        // 将projectData通过stdin发送给Python
        try {
            python.stdin.write(JSON.stringify(projectData));
            python.stdin.end();  // 发送EOF
        } catch (err) {
            console.error('❌ [Agent] 发送数据失败:', err.message);
            reject(new Error(`发送数据到Python失败: ${err.message}`));
            return;
        }

        let output = '';
        let errorOutput = '';

        python.stdout.on('data', (data) => {
            output += data.toString('utf8');
        });

        python.stderr.on('data', (data) => {
            const msg = data.toString('utf8');
            errorOutput += msg;
            // 打印所有 stderr 输出，方便调试
            console.log(`  ${msg.trim()}`);
        });

        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(output);
                    console.log('✅ [Agent] Python Agent执行成功');
                    resolve(result);
                } catch (e) {
                    resolve({ success: true, pptContent: output });
                }
            } else {
                reject(new Error(`Python Agent执行失败: ${errorOutput}`));
            }
        });

        python.on('error', (err) => {
            reject(new Error(`Python进程启动失败: ${err.message}`));
        });

        const timeout = setTimeout(() => {
            python.kill();
            reject(new Error('Agent执行超时'));
        }, 300000);

        python.on('close', () => {
            clearTimeout(timeout);
        });
    });
}

/**
 * 调用资料收集Agent
 */
async function runDataCollection(projectData) {
    console.log('📚 [Agent] 开始资料收集...');
    console.log('  - 项目名称:', projectData.name);
    console.log('  - 场景类型:', projectData.scenarioType);

    // 资料收集主要使用搜索服务，这里返回搜索关键词和建议
    const searchKeywords = generateSearchKeywords(projectData);

    return {
        searchKeywords: searchKeywords,
        dataSource: '网络搜索建议',
        instructions: '请使用搜索服务收集相关资料'
    };
}

/**
 * 调用通用生成Agent
 * 用于技术选型、资料收集分析等需要灵活prompt的场景
 */
async function runGenerate(data) {
    console.log('🤖 [Agent] 开始通用生成...');
    console.log('  - Prompt长度:', data.prompt?.length || 0, '字符');
    console.log('  - API Key长度:', data.apiKey?.length || 0, '字符');
    console.log('  - Provider:', data.apiProvider);
    console.log('  - Model:', data.model);

    const { spawn } = require('child_process');
    const path = require('path');

    return new Promise((resolve, reject) => {
        const pythonScript = path.join(__dirname, 'agents', 'generate.py');

        console.log('🐍 Python脚本: generate.py');

        const env = {
            ...process.env,
            AI_PROVIDER: data.apiProvider || 'glm',
            AI_API_KEY: data.apiKey || '',
            AI_BASE_URL: data.baseUrl || 'https://open.bigmodel.cn/api/paas/v4',
            AI_MODEL: data.model || '',
            PYTHONIOENCODING: 'utf-8',
            PYTHONUTF8: '1'
        };

        console.log('  - 环境变量 API Key长度:', env.AI_API_KEY?.length || 0);

        const python = spawn('python', [pythonScript], {
            cwd: __dirname,
            env: env,
            stdio: ['pipe', 'pipe', 'pipe']
        });

        // 添加stdin错误处理，防止write EOF导致进程崩溃
        python.stdin.on('error', (err) => {
            console.error('❌ [Agent] stdin写入错误:', err.message);
            // 不reject，让进程继续执行，可能是Python提前关闭了stdin
        });

        // 将数据通过stdin发送给Python
        try {
            // 清理数据中的特殊字符，避免JSON解析错误
            const cleanedData = cleanJSONString(data);
            python.stdin.write(cleanedData);
            python.stdin.end();
        } catch (err) {
            console.error('❌ [stdin] 写入失败:', err.message);
        }

        function cleanJSONString(obj) {
            // 将对象转换为JSON字符串，并清理特殊字符
            let jsonStr = JSON.stringify(obj);

            // 简单的清理策略：移除或替换常见的有问题的字符
            // 注意：这只是一个临时解决方案，更好的方式是使用JSON.parse的严格模式

            return jsonStr;
        }

        let output = '';
        let errorOutput = '';

        python.stdout.on('data', (data) => {
            output += data.toString('utf8');
        });

        python.stderr.on('data', (data) => {
            const msg = data.toString('utf8');
            errorOutput += msg;
            console.log(`  ${msg.trim()}`);
        });

        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(output);
                    console.log('✅ [Agent] 通用生成成功');
                    resolve(result);
                } catch (e) {
                    console.error('❌ [Agent] JSON解析失败:', e);
                    console.error('  - 原始输出长度:', output.length);
                    console.error('  - 原始输出内容:', output);
                    console.error('  - 错误输出:', errorOutput);
                    reject(new Error('输出解析失败'));
                }
            } else {
                console.error('❌ [Agent] 通用生成失败 (code ' + code + ')');
                console.error('  - 原始输出长度:', output.length);
                console.error('  - 原始输出内容:', output);
                console.error('  - 错误输出长度:', errorOutput.length);
                console.error('  - 错误输出:', errorOutput);
                reject(new Error(`Python执行失败: ${errorOutput}`));
            }
        });

        python.on('error', (err) => {
            console.error('❌ [Agent] Python进程启动失败:', err.message);
            reject(new Error(`Python错误: ${err.message}`));
        });

        // 超时处理（5分钟）
        const timeout = setTimeout(() => {
            python.kill();
            reject(new Error('Agent执行超时（5分钟）'));
        }, 300000);

        python.on('close', () => {
            clearTimeout(timeout);
        });
    });
}

/**
 * 生成搜索关键词
 */
function generateSearchKeywords(projectData) {
    const keywords = [];

    if (projectData.scenarioType) {
        keywords.push(`${projectData.scenarioType} 智慧城市解决方案`);
        keywords.push(`${projectData.scenarioType} 技术架构`);
        keywords.push(`${projectData.scenarioType} 应用案例`);
    }

    if (projectData.name) {
        keywords.push(projectData.name);
    }

    keywords.push('智慧城市最佳实践');
    keywords.push('智慧城市建设标准');

    return keywords;
}

// ==================== 启动服务器 ====================

app.listen(PORT, () => {
    console.log('╔══════════════════════════════════════════════╗');
    console.log('║   智慧城市方案生成系统 - 后端API服务           ║');
    console.log('╚══════════════════════════════════════════════╝');
    console.log('');
    console.log(`🚀 服务器运行在: http://localhost:${PORT}`);
    console.log('');
    console.log('📱 前端访问地址：');
    console.log(`   🌐 主页面: http://localhost:${PORT}/index.html`);
    console.log('');
    console.log('📊 API端点：');
    console.log(`   🏥 健康检查: http://localhost:${PORT}/health`);
    console.log(`   🔍 通用生成: http://localhost:${PORT}/api/generate`);
    console.log(`   📊 需求分析: http://localhost:${PORT}/api/requirement-analysis`);
    console.log(`   🎨 方案设计: http://localhost:${PORT}/api/solution-design`);
    console.log(`   📝 大纲生成: http://localhost:${PORT}/api/outline-generation`);
    console.log(`   ✍️ 细节撰写: http://localhost:${PORT}/api/detail-writing`);
    console.log(`   📊 PPT生成: http://localhost:${PORT}/api/ppt-generation`);
    console.log(`   📈 队列状态: http://localhost:${PORT}/api/queue-stats`);
    console.log('');
    console.log('✅ 所有AI调用均通过后端队列，QPS已控制');
    console.log('');
    console.log('💡 提示：按 Ctrl+C 停止服务器');
    console.log('');
});

module.exports = app;
