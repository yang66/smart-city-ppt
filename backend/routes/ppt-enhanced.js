/**
 * 增强的PPT生成路由
 * 支持模板选择、字体配置、图表生成、预览
 */

const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

const ENHANCED_AGENT_PATH = path.join(__dirname, '../agents/ppt_enhanced.py');
const OUTPUT_DIR = path.join(__dirname, '../../output/ppt-enhanced');

// 存储生成的文件映射 {timestamp: filename}
const fileMap = new Map();

/**
 * 获取可用模板列表
 */
router.get('/templates', async (req, res) => {
    try {
        console.log('[PPT增强] 获取模板列表...');

        const python = spawn('python', [ENHANCED_AGENT_PATH, 'list_templates'], {
            cwd: path.dirname(ENHANCED_AGENT_PATH)
        });

        let output = '';
        let error = '';

        python.stdout.on('data', (data) => {
            output += data.toString();
        });

        python.stderr.on('data', (data) => {
            error += data.toString();
        });

        python.on('close', (code) => {
            if (code !== 0) {
                console.error('[PPT增强] 获取模板失败:', error);
                res.status(500).json({
                    success: false,
                    error: '获取模板列表失败'
                });
                return;
            }

            try {
                const result = JSON.parse(output);
                res.json(result);
            } catch (e) {
                console.error('[PPT增强] 解析输出失败:', e);
                res.status(500).json({
                    success: false,
                    error: '解析模板列表失败'
                });
            }
        });
    } catch (error) {
        console.error('[PPT增强] 获取模板失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 获取可用字体列表
 */
router.get('/fonts', async (req, res) => {
    try {
        console.log('[PPT增强] 获取字体列表...');

        const python = spawn('python', [ENHANCED_AGENT_PATH, 'list_fonts'], {
            cwd: path.dirname(ENHANCED_AGENT_PATH)
        });

        let output = '';
        let error = '';

        python.stdout.on('data', (data) => {
            output += data.toString();
        });

        python.stderr.on('data', (data) => {
            error += data.toString();
        });

        python.on('close', (code) => {
            if (code !== 0) {
                console.error('[PPT增强] 获取字体失败:', error);
                res.status(500).json({
                    success: false,
                    error: '获取字体列表失败'
                });
                return;
            }

            try {
                const result = JSON.parse(output);
                res.json(result);
            } catch (e) {
                console.error('[PPT增强] 解析输出失败:', e);
                res.status(500).json({
                    success: false,
                    error: '解析字体列表失败'
                });
            }
        });
    } catch (error) {
        console.error('[PPT增强] 获取字体失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 创建模板预览
 */
router.post('/preview', async (req, res) => {
    try {
        const { template_id, font_id } = req.body;

        console.log('[PPT增强] 创建预览:', { template_id, font_id });

        const python = spawn('python', [ENHANCED_AGENT_PATH, 'create_preview', template_id, font_id], {
            cwd: path.dirname(ENHANCED_AGENT_PATH)
        });

        let output = '';
        let error = '';

        python.stdout.on('data', (data) => {
            output += data.toString();
        });

        python.stderr.on('data', (data) => {
            error += data.toString();
        });

       python.on('close', (code) => {
            if (code !== 0) {
                console.error('[PPT增强] 创建预览失败:', error);
                res.status(500).json({
                    success: false,
                    error: '创建预览失败'
                });
                return;
            }

            try {
                const result = JSON.parse(output);
                if (result.success) {
                    // 返回预览文件的下载URL
                    const filename = path.basename(result.preview_file);
                    res.json({
                        success: true,
                        preview_url: `/api/ppt-enhanced/preview/${filename}`,
                        filename: result.filename
                    });
                } else {
                    res.status(500).json(result);
                }
            } catch (e) {
                console.error('[PPT增强] 解析输出失败:', e);
                res.status(500).json({
                    success: false,
                    error: '解析预览结果失败'
                });
            }
        });

    } catch (error) {
        console.error('[PPT增强] 预览请求失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 生成增强的PPT
 */
router.post('/generate', async (req, res) => {
    try {
        const projectData = req.body;
        const options = req.body.options || {};

        console.log('[PPT增强] 生成PPT:', projectData.name);
        console.log('[PPT增强] 选项:', options);

        return new Promise((resolve, reject) => {
            const python = spawn('python', [ENHANCED_AGENT_PATH, 'generate'], {
                cwd: path.dirname(ENHANCED_AGENT_PATH),
                stdio: ['pipe', 'pipe', 'pipe'],
                env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
            });

            // 发送项目数据（使用UTF-8编码）
            try {
                const jsonData = JSON.stringify(projectData);
                python.stdin.write(jsonData, 'utf8');
                python.stdin.end();
            } catch (err) {
                reject(new Error(`发送数据失败: ${err.message}`));
                return;
            }

            let output = '';
            let error = '';

            python.stdout.on('data', (data) => {
                output += data.toString('utf8');
            });

            python.stderr.on('data', (data) => {
                error += data.toString('utf8');
                console.log('[PPT增强]', data.toString('utf8'));
            });

            python.on('close', (code) => {
                clearTimeout(timeout); // 清除超时定时器

                if (code !== 0) {
                    console.error('[PPT增强] 生成失败:', error);
                    res.status(500).json({
                        success: false,
                        error: 'PPT生成失败'
                    });
                    return;
                }

                try {
                    const result = JSON.parse(output);

                    if (result.success) {
                        const filename = path.basename(result.file_path);
                        const fileId = Date.now().toString(); // 使用时间戳作为ID
                        fileMap.set(fileId, filename);

                        // 使用文件ID而不是文件名，避免中文编码问题
                        const publicPath = `/api/ppt-enhanced/download?id=${fileId}`;

                        res.json({
                            success: true,
                            fileName: filename,
                            downloadUrl: publicPath,
                            slideCount: result.slide_count,
                            templateUsed: result.template_used,
                            fontUsed: result.font_used,
                            chartsAdded: result.charts_added
                        });
                    } else {
                        res.status(500).json(result);
                    }
                } catch (e) {
                    console.error('[PPT增强] 解析输出失败:', e);
                    res.status(500).json({
                        success: false,
                        error: '解析生成结果失败'
                    });
                }
            });

            python.on('error', (err) => {
                clearTimeout(timeout); // 清除超时定时器
                console.error('[PPT增强] Python进程错误:', err);
                reject(new Error(`Python进程错误: ${err.message}`));
            });

            // 超时处理
            const timeout = setTimeout(() => {
                python.kill();
                reject(new Error('PPT生成超时 (120秒)'));
            }, 120000);
        });

    } catch (error) {
        console.error('[PPT增强] 生成请求失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 下载预览文件
 */
router.get('/preview/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(OUTPUT_DIR, filename);

        await fs.access(filePath);

        res.download(filePath, filename);
    } catch (error) {
        console.error('[PPT增强] 下载预览失败:', error);
        res.status(404).json({
            success: false,
            error: '文件不存在'
        });
    }
});

/**
 * 下载生成的PPT
 */
router.get('/download', async (req, res) => {
    try {
        const fileId = req.query.id;
        if (!fileId) {
            return res.status(400).json({
                success: false,
                error: '缺少文件ID参数'
            });
        }

        const filename = fileMap.get(fileId);
        if (!filename) {
            console.error('[PPT增强] 文件ID不存在:', fileId);
            return res.status(404).json({
                success: false,
                error: '文件不存在或已过期'
            });
        }

        const filePath = path.join(OUTPUT_DIR, filename);
        console.log('[PPT增强] 下载请求:', filePath);

        await fs.access(filePath);

        res.download(filePath, filename);
    } catch (error) {
        console.error('[PPT增强] 下载PPT失败:', error);
        res.status(404).json({
            success: false,
            error: '文件不存在'
        });
    }
});

/**
 * 提取PPT样式
 * POST /api/ppt-enhanced/extract-style
 */
router.post('/extract-style', async (req, res) => {
    try {
        console.log('[PPT增强] 收到样式提取请求');

        if (!req.files || !req.files.file) {
            return res.status(400).json({
                success: false,
                error: '请上传PPT文件'
            });
        }

        const uploadedFile = req.files.file;
        const uploadDir = path.join(__dirname, '../../uploads/ppt');

        // 清理文件名，只保留安全字符（字母、数字、下划线、连字符、点）
        const originalName = uploadedFile.name;
        const ext = path.extname(originalName);
        const baseName = path.basename(originalName, ext);
        const safeName = baseName.replace(/[^a-zA-Z0-9_\-\u4e00-\u9fa5]/g, '_');
        const safeFileName = `${safeName}${ext}`;
        const filePath = path.join(uploadDir, safeFileName);

        // 确保上传目录存在
        await fs.mkdir(uploadDir, { recursive: true });

        // 保存上传的文件
        await uploadedFile.mv(filePath);

        console.log('[PPT增强] 文件已保存:', originalName, '->', safeFileName);

        // 调用Python脚本提取样式
        const python = spawn('python', [
            path.join(__dirname, '../agents/extract_ppt_style.py')
        ], {
            cwd: path.dirname(ENHANCED_AGENT_PATH)
        });

        // 发送文件路径
        python.stdin.write(JSON.stringify({ file_path: filePath }));
        python.stdin.end();

        let output = '';
        let error = '';

        python.stdout.on('data', (data) => {
            output += data.toString();
        });

        python.stderr.on('data', (data) => {
            error += data.toString();
            console.log('[PPT增强]', data.toString());
        });

        python.on('close', (code) => {
            if (code !== 0) {
                console.error('[PPT增强] 样式提取失败:', error);
                res.status(500).json({
                    success: false,
                    error: '样式提取失败'
                });
                return;
            }

            try {
                const result = JSON.parse(output);

                if (result.success) {
                    // 删除上传的文件
                    fs.unlink(filePath).catch(() => {});

                    // 返回友好的样式信息
                    const styleInfo = {
                        success: true,
                        templateName: uploadedFile.name,
                        totalSlides: result.total_slides,
                        primaryColor: result.style.theme_colors[0] || '未知',
                        font: result.style.fonts.title_font || '未知',
                        fontSize: result.style.fonts.title_size || '未知',
                        layout: result.style.layout,
                        themeColors: result.style.theme_colors,
                        sampleSlides: result.sample_slides
                    };

                    res.json(styleInfo);
                } else {
                    res.status(500).json(result);
                }
            } catch (e) {
                console.error('[PPT增强] 解析输出失败:', e);
                res.status(500).json({
                    success: false,
                    error: '解析样式失败'
                });
            }
        });

        python.on('error', (err) => {
            console.error('[PPT增强] Python进程错误:', err);
            res.status(500).json({
                success: false,
                error: '处理失败'
            });
        });

    } catch (error) {
        console.error('[PPT增强] 样式提取请求失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
