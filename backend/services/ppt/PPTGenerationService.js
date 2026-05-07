/**
 * PPT生成服务
 * 协调前端引擎和后端Python引擎
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

class PPTGenerationService {
    constructor() {
        this.pythonEnginePath = path.join(__dirname, 'engines/PythonPPTEngine.py');
    }

    /**
     * 生成PPT（调用Python引擎）
     * @param {Object} content - PPT内容
     * @param {Object} styleConfig - 样式配置
     * @returns {Promise<Object>} 生成结果
     */
    async generateFinalPPT(content, styleConfig) {
        console.log('🎨 [PPTGenerationService] 调用Python引擎生成PPT...');

        try {
            // 创建临时文件存储输入数据
            const inputData = {
                content: content,
                style_config: styleConfig,
                timestamp: new Date().toISOString()
            };

            const tempInputFile = path.join(os.tmpdir(), `ppt_input_${Date.now()}.json`);
            fs.writeFileSync(tempInputFile, JSON.stringify(inputData, null, 2));

            // 调用Python脚本
            const result = await this._callPythonEngine(tempInputFile);

            // 清理临时文件
            try {
                fs.unlinkSync(tempInputFile);
            } catch (error) {
                console.warn('⚠️ [PPTGenerationService] 清理临时文件失败:', error.message);
            }

            return result;

        } catch (error) {
            console.error('❌ [PPTGenerationService] 生成失败:', error);
            throw error;
        }
    }

    /**
     * 调用Python引擎
     * @private
     */
    async _callPythonEngine(inputFile) {
        return new Promise((resolve, reject) => {
            const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';

            const args = [
                this.pythonEnginePath,
                '--input', inputFile
            ];

            console.log(`🐍 [PPTGenerationService] 执行命令: ${pythonCommand} ${args.join(' ')}`);

            const pythonProcess = spawn(pythonCommand, args);

            let stdout = '';
            let stderr = '';

            pythonProcess.stdout.on('data', (data) => {
                stdout += data.toString();
            });

            pythonProcess.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            pythonProcess.on('close', (code) => {
                console.log(`🐍 [PPTGenerationService] Python进程退出，代码: ${code}`);

                if (code !== 0) {
                    console.error('❌ [PPTGenerationService] Python错误:', stderr);
                    reject(new Error(`Python执行失败 (退出码: ${code}): ${stderr}`));
                    return;
                }

                try {
                    // 解析Python脚本的输出
                    const outputLines = stdout.trim().split('\n');
                    const jsonLine = outputLines.find(line => line.startsWith('RESULT:'));

                    if (jsonLine) {
                        const jsonStr = jsonLine.substring(6); // 移除"RESULT:"前缀
                        const result = JSON.parse(jsonStr);

                        if (result.success) {
                            // 检查文件是否存在
                            if (fs.existsSync(result.file_path)) {
                                resolve(result);
                            } else {
                                reject(new Error('生成的PPT文件不存在'));
                            }
                        } else {
                            reject(new Error(result.error || 'Python生成失败'));
                        }
                    } else {
                        reject(new Error('Python输出格式错误'));
                    }

                } catch (error) {
                    console.error('❌ [PPTGenerationService] 解析Python输出失败:', error);
                    reject(new Error(`解析输出失败: ${error.message}`));
                }
            });

            pythonProcess.on('error', (error) => {
                console.error('❌ [PPTGenerationService] Python进程错误:', error);
                reject(new Error(`启动Python失败: ${error.message}。请确保Python已安装且python-pptx库可用。`));
            });
        });
    }

    /**
     * 分析案例（调用Python案例分析器）
     * @param {string} filePath - PPT文件路径
     * @returns {Promise<Object>} 分析结果
     */
    async analyzeCase(filePath) {
        console.log('🔍 [PPTGenerationService] 分析PPT案例...');

        try {
            // 调用Python分析脚本
            const result = await this._callPythonAnalyzer(filePath);

            return result;

        } catch (error) {
            console.error('❌ [PPTGenerationService] 案例分析失败:', error);
            throw error;
        }
    }

    /**
     * 调用Python分析器
     * @private
     */
    async _callPythonAnalyzer(filePath) {
        return new Promise((resolve, reject) => {
            const analyzerPath = path.join(__dirname, 'engines/CaseAnalyzer.py');

            const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';

            const args = [
                analyzerPath,
                '--file', filePath
            ];

            console.log(`🐍 [PPTGenerationService] 执行分析: ${pythonCommand} ${args.join(' ')}`);

            const pythonProcess = spawn(pythonCommand, args);

            let stdout = '';
            let stderr = '';

            pythonProcess.stdout.on('data', (data) => {
                stdout += data.toString();
            });

            pythonProcess.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            pythonProcess.on('close', (code) => {
                if (code !== 0) {
                    reject(new Error(`Python分析失败 (退出码: ${code}): ${stderr}`));
                    return;
                }

                try {
                    const result = JSON.parse(stdout.trim());
                    resolve(result);
                } catch (error) {
                    reject(new Error(`解析分析结果失败: ${error.message}`));
                }
            });

            pythonProcess.on('error', (error) => {
                reject(new Error(`启动Python失败: ${error.message}`));
            });
        });
    }

    /**
     * 检查Python环境
     * @returns {Promise<Object>} 环境检查结果
     */
    async checkPythonEnvironment() {
        console.log('🔍 [PPTGenerationService] 检查Python环境...');

        try {
            // 检查Python是否可用
            const pythonAvailable = await this._checkPython();

            // 检查python-pptx是否安装
            const pptxInstalled = await this._checkPPTX();

            return {
                pythonAvailable,
                pptxInstalled,
                ready: pythonAvailable && pptxInstalled
            };

        } catch (error) {
            console.error('❌ [PPTGenerationService] 环境检查失败:', error);
            return {
                pythonAvailable: false,
                pptxInstalled: false,
                ready: false,
                error: error.message
            };
        }
    }

    /**
     * 检查Python是否可用
     * @private
     */
    async _checkPython() {
        return new Promise((resolve) => {
            const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';

            const pythonProcess = spawn(pythonCommand, ['--version']);

            pythonProcess.on('close', (code) => {
                resolve(code === 0);
            });

            pythonProcess.on('error', () => {
                resolve(false);
            });
        });
    }

    /**
     * 检查python-pptx是否安装
     * @private
     */
    async _checkPPTX() {
        return new Promise((resolve) => {
            const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';

            const pythonProcess = spawn(pythonCommand, ['-c', 'import pptx; print(pptx.__version__)']);

            let output = '';

            pythonProcess.stdout.on('data', (data) => {
                output += data.toString();
            });

            pythonProcess.on('close', (code) => {
                resolve(code === 0);
            });

            pythonProcess.on('error', () => {
                resolve(false);
            });
        });
    }

    /**
     * 生成文件下载URL
     * @param {string} filePath - 文件路径
     * @returns {string} 下载URL
     */
    getDownloadUrl(filePath) {
        const fileName = path.basename(filePath);
        return `/api/ppt-generation/download/${fileName}`;
    }

    /**
     * 删除临时文件
     * @param {string} filePath - 文件路径
     */
    cleanupFile(filePath) {
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log('🗑️ [PPTGenerationService] 清理文件:', filePath);
            }
        } catch (error) {
            console.warn('⚠️ [PPTGenerationService] 清理文件失败:', error.message);
        }
    }
}

module.exports = PPTGenerationService;
