/**
 * PPT生成路由
 * 处理PPT相关的API请求
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const PPTGenerationService = require('../services/ppt/PPTGenerationService');

// 配置文件上传
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        cb(null, 'ppt-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        const allowedTypes = [
            'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        ];
        const extname = path.extname(file.originalname).toLowerCase();

        if (allowedTypes.includes(file.mimetype) || extname === '.pptx') {
            cb(null, true);
        } else {
            cb(new Error('只支持.pptx格式的文件'));
        }
    }
});

// 创建服务实例
const pptService = new PPTGenerationService();

// 文件ID映射（临时存储）
const fileMap = new Map();

// 清理过期文件（每小时执行一次）
const FILE_EXPIRY_MS = 60 * 60 * 1000; // 1小时
setInterval(() => {
    const now = Date.now();
    for (const [fileId, data] of fileMap.entries()) {
        if (now - data.timestamp > FILE_EXPIRY_MS) {
            // 删除过期文件
            try {
                if (fs.existsSync(data.filePath)) {
                    fs.unlinkSync(data.filePath);
                    console.log(`🗑️ [PPT-Generation] 已删除过期文件: ${fileId}`);
                }
            } catch (error) {
                console.error(`❌ [PPT-Generation] 删除文件失败:`, error);
            }
            fileMap.delete(fileId);
        }
    }
}, 60 * 60 * 1000); // 每小时清理一次

/**
 * 检查环境
 * GET /api/ppt-generation/check-env
 */
router.get('/check-env', async (req, res) => {
    try {
        const envStatus = await pptService.checkPythonEnvironment();
        res.json({
            success: true,
            environment: envStatus
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 上传案例
 * POST /api/ppt-generation/upload-case
 */
router.post('/upload-case', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: '未上传文件'
            });
        }

        console.log('📤 [PPT-Generation] 收到案例上传:', req.file.originalname);

        // 获取元数据
        const metadata = JSON.parse(req.body.metadata || '{}');

        // 分析案例（如果需要）
        let analysis = null;
        try {
            analysis = await pptService.analyzeCase(req.file.path);
        } catch (error) {
            console.warn('⚠️ [PPT-Generation] 案例分析失败，使用默认配置:', error.message);
        }

        // 保存案例文件
        const caseDir = path.join(__dirname, '../../frontend/templates/ppt-cases');
        if (!fs.existsSync(caseDir)) {
            fs.mkdirSync(caseDir, { recursive: true });
        }

        const caseId = `case-${Date.now()}`;
        const caseSubDir = path.join(caseDir, caseId);
        fs.mkdirSync(caseSubDir, { recursive: true });

        const caseFileName = 'case.pptx';
        const caseFilePath = path.join(caseSubDir, caseFileName);
        fs.renameSync(req.file.path, caseFilePath);

        // 生成配置文件
        const config = analysis || {
            colors: {
                primary: '#0070C0',
                secondary: '#00B0F0'
            },
            fonts: {
                title: { name: 'Microsoft YaHei', size: 32, bold: true },
                body: { name: 'Microsoft YaHei', size: 18 }
            }
        };

        const configFileName = 'config.json';
        const configFilePath = path.join(caseSubDir, configFileName);
        fs.writeFileSync(configFilePath, JSON.stringify(config, null, 2));

        // 生成预览图（简化版）
        const previewFileName = 'preview.png';
        const previewFilePath = path.join(caseSubDir, previewFileName);
        // TODO: 使用python-pptx生成实际的预览图

        // 返回案例信息
        const caseInfo = {
            id: caseId,
            name: metadata.name || req.file.originalname.replace('.pptx', ''),
            description: metadata.description || '',
            tags: metadata.tags || [],
            scenarioType: metadata.scenarioType || 'general',
            file: `ppt-cases/${caseId}/${caseFileName}`,
            preview: `ppt-cases/${caseId}/${previewFileName}`,
            config: `ppt-cases/${caseId}/${configFileName}`,
            uploadDate: new Date().toISOString(),
            analysis: analysis
        };

        console.log('✅ [PPT-Generation] 案例上传成功:', caseId);

        res.json({
            success: true,
            case: caseInfo
        });

    } catch (error) {
        console.error('❌ [PPT-Generation] 上传案例失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 获取案例列表
 * GET /api/ppt-generation/cases
 */
router.get('/cases', async (req, res) => {
    try {
        const casesJsonPath = path.join(__dirname, '../../frontend/templates/ppt-cases/cases.json');

        if (!fs.existsSync(casesJsonPath)) {
            return res.json({
                success: true,
                cases: []
            });
        }

        const casesContent = fs.readFileSync(casesJsonPath, 'utf8');
        const casesData = JSON.parse(casesContent);

        res.json({
            success: true,
            cases: casesData.cases || []
        });

    } catch (error) {
        console.error('❌ [PPT-Generation] 获取案例列表失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 生成最终版PPT
 * POST /api/ppt-generation/generate-final
 */
router.post('/generate-final', async (req, res) => {
    try {
        const { content, styleConfig } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                error: '缺少PPT内容'
            });
        }

        console.log('🎨 [PPT-Generation] 生成最终版PPT...');

        // 调用服务生成PPT
        const result = await pptService.generateFinalPPT(content, styleConfig);

        // 生成文件ID和下载URL
        const fileId = `ppt-${Date.now()}`;
        const downloadUrl = `/api/ppt-generation/download/${fileId}`;

        // 将文件ID映射到实际文件路径（临时存储）
        fileMap.set(fileId, {
            filePath: result.file_path,
            fileName: result.file_name,
            fileSize: result.file_size,
            timestamp: Date.now()
        });

        console.log('✅ [PPT-Generation] PPT生成成功，文件ID:', fileId);

        res.json({
            success: true,
            result: {
                fileId: fileId,
                filePath: result.file_path,
                downloadUrl: downloadUrl,
                fileName: result.file_name,
                fileSize: result.file_size
            }
        });

    } catch (error) {
        console.error('❌ [PPT-Generation] 生成最终版PPT失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 下载PPT文件
 * GET /api/ppt-generation/download/:fileId
 */
router.get('/download/:fileId', (req, res) => {
    try {
        const fileId = req.params.fileId;

        // 从Map中获取文件信息
        const fileData = fileMap.get(fileId);

        if (!fileData) {
            console.warn(`⚠️ [PPT-Generation] 文件不存在: ${fileId}`);
            return res.status(404).json({
                success: false,
                error: '文件不存在或已过期'
            });
        }

        // 检查文件是否存在
        if (!fs.existsSync(fileData.filePath)) {
            console.error(`❌ [PPT-Generation] 文件路径不存在: ${fileData.filePath}`);
            fileMap.delete(fileId);
            return res.status(404).json({
                success: false,
                error: '文件不存在'
            });
        }

        // 设置响应头
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileData.fileName)}"`);
        res.setHeader('Content-Length', fileData.fileSize);

        // 创建文件流并发送
        const fileStream = fs.createReadStream(fileData.filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ [PPT-Generation] 文件流错误:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    error: '文件读取失败'
                });
            }
        });

        fileStream.on('end', () => {
            console.log(`✅ [PPT-Generation] 文件下载完成: ${fileId}`);
        });

    } catch (error) {
        console.error('❌ [PPT-Generation] 下载文件失败:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
});

/**
 * 保存案例配置
 * POST /api/ppt-generation/save-cases-config
 */
router.post('/save-cases-config', async (req, res) => {
    try {
        const config = req.body;

        const configPath = path.join(__dirname, '../../frontend/templates/ppt-cases/cases.json');

        // 读取现有配置
        let existingConfig = { cases: [], standardTemplates: [] };
        if (fs.existsSync(configPath)) {
            const content = fs.readFileSync(configPath, 'utf8');
            existingConfig = JSON.parse(content);
        }

        // 合并配置
        if (config.cases) {
            existingConfig.cases = config.cases;
        }
        if (config.standardTemplates) {
            existingConfig.standardTemplates = config.standardTemplates;
        }
        existingConfig.lastUpdated = config.lastUpdated || new Date().toISOString();

        // 保存配置
        fs.writeFileSync(configPath, JSON.stringify(existingConfig, null, 2));

        console.log('💾 [PPT-Generation] 案例配置已保存');

        res.json({
            success: true,
            message: '配置保存成功'
        });

    } catch (error) {
        console.error('❌ [PPT-Generation] 保存配置失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * 删除案例
 * DELETE /api/ppt-generation/cases/:caseId
 */
router.delete('/cases/:caseId', async (req, res) => {
    try {
        const caseId = req.params.caseId;

        // 删除案例文件夹
        const caseDir = path.join(__dirname, `../../frontend/templates/ppt-cases/${caseId}`);

        if (fs.existsSync(caseDir)) {
            fs.rmSync(caseDir, { recursive: true, force: true });
            console.log('🗑️ [PPT-Generation] 已删除案例:', caseId);
        }

        // 更新配置文件
        const configPath = path.join(__dirname, '../../frontend/templates/ppt-cases/cases.json');
        if (fs.existsSync(configPath)) {
            const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
            config.cases = config.cases.filter(c => c.id !== caseId);
            fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
        }

        res.json({
            success: true,
            message: '案例删除成功'
        });

    } catch (error) {
        console.error('❌ [PPT-Generation] 删除案例失败:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
