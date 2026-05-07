/**
 * 案例分析器
 * 分析上传的PPT文件，提取样式和布局信息
 */

class CaseAnalyzer {
    constructor() {
        this.name = '案例分析器';
        this.version = '1.0.0';
    }

    /**
     * 分析PPT文件
     * @param {File} file - PPT文件对象
     * @param {Object} options - 分析选项
     * @returns {Promise<Object>} 分析结果
     */
    async analyze(file, options = {}) {
        console.log('📊 [CaseAnalyzer] 开始分析PPT文件:', file.name);

        const defaultOptions = {
            extractColors: true,
            extractFonts: true,
            extractLayouts: true,
            generatePreview: true,
            analyzeSlides: true
        };

        const config = { ...defaultOptions, ...options };

        try {
            // 验证文件
            this._validateFile(file);

            // 加载并解压PPT文件
            const zip = await this._loadZip(file);

            // 提取基本信息
            const basicInfo = await this._extractBasicInfo(zip, file);

            // 提取配色方案
            const colors = config.extractColors ? await this._extractColorScheme(zip) : null;

            // 提取字体方案
            const fonts = config.extractFonts ? await this._extractFontScheme(zip) : null;

            // 提取版式信息
            const layouts = config.extractLayouts ? await this._extractLayouts(zip) : null;

            // 分析幻灯片
            const slides = config.analyzeSlides ? await this._analyzeSlides(zip) : null;

            // 生成预览
            const preview = config.generatePreview ? await this._generatePreview(zip, basicInfo) : null;

            const analysisResult = {
                id: this._generateCaseId(file.name),
                name: file.name.replace('.pptx', ''),
                originalFileName: file.name,
                fileSize: file.size,
                uploadDate: new Date().toISOString(),
                basicInfo: basicInfo,
                colors: colors,
                fonts: fonts,
                layouts: layouts,
                slides: slides,
                preview: preview,
                metadata: {
                    analyzedAt: new Date().toISOString(),
                    analyzerVersion: this.version
                }
            };

            console.log('✅ [CaseAnalyzer] 分析完成:', analysisResult);
            return analysisResult;

        } catch (error) {
            console.error('❌ [CaseAnalyzer] 分析失败:', error);
            throw new Error(`PPT分析失败: ${error.message}`);
        }
    }

    /**
     * 验证文件
     * @private
     */
    _validateFile(file) {
        if (!file) {
            throw new Error('文件对象为空');
        }

        const validTypes = [
            'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        ];

        const fileName = file.name.toLowerCase();
        if (!fileName.endsWith('.pptx')) {
            throw new Error('只支持.pptx格式的文件');
        }

        if (file.size === 0) {
            throw new Error('文件大小为0');
        }
    }

    /**
     * 加载ZIP文件
     * @private
     */
    async _loadZip(file) {
        const JSZip = window.JSZip;
        if (!JSZip) {
            throw new Error('JSZip库未加载，请确保引入了JSZip');
        }

        try {
            const arrayBuffer = await file.arrayBuffer();
            const zip = await JSZip.loadAsync(arrayBuffer);
            return zip;
        } catch (error) {
            throw new Error(`文件加载失败: ${error.message}`);
        }
    }

    /**
     * 提取基本信息
     * @private
     */
    async _extractBasicInfo(zip, file) {
        // 尝试读取文档属性
        let docProperties = {};
        try {
            const propsXml = await zip.file('docProps/app.xml')?.async('string');
            if (propsXml) {
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(propsXml, 'text/xml');

                docProperties = {
                    application: this._getXmlValue(xmlDoc, 'Application'),
                    slides: parseInt(this._getXmlValue(xmlDoc, 'Slides') || '0'),
                    words: parseInt(this._getXmlValue(xmlDoc, 'Words') || '0'),
                    created: this._getXmlValue(xmlDoc, 'Created')
                };
            }
        } catch (error) {
            console.warn('无法读取文档属性');
        }

        return {
            fileName: file.name,
            fileSize: file.size,
            slideCount: docProperties.slides || 0,
            application: docProperties.application || 'Unknown',
            properties: docProperties
        };
    }

    /**
     * 提取配色方案
     * @private
     */
    async _extractColorScheme(zip) {
        try {
            const themeXml = await zip.file('ppt/theme/theme1.xml')?.async('string');
            if (!themeXml) {
                console.warn('未找到主题文件');
                return this._getDefaultColorScheme();
            }

            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(themeXml, 'text/xml');

            const colors = {};

            // 提取accent颜色
            ['accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6'].forEach(key => {
                const node = xmlDoc.querySelector(`a\\:${key}`);
                if (node) {
                    const srgbClr = node.querySelector('a\\:srgbClr');
                    if (srgbClr) {
                        const colorVal = srgbClr.getAttribute('val');
                        colors[key] = '#' + colorVal;
                    }
                }
            });

            // 提取基础颜色
            const lt1 = xmlDoc.querySelector('a\\:lt1'); // Light 1
            const dk1 = xmlDoc.querySelector('a\\:dk1'); // Dark 1

            if (lt1) {
                const srgbClr = lt1.querySelector('a\\:srgbClr');
                if (srgbClr) colors.background1 = '#' + srgbClr.getAttribute('val');
            }

            if (dk1) {
                const srgbClr = dk1.querySelector('a\\:srgbClr');
                if (srgbClr) colors.text1 = '#' + srgbClr.getAttribute('val');
            }

            // 如果没有提取到颜色，使用默认方案
            if (Object.keys(colors).length === 0) {
                return this._getDefaultColorScheme();
            }

            return colors;

        } catch (error) {
            console.warn('提取配色方案失败:', error);
            return this._getDefaultColorScheme();
        }
    }

    /**
     * 获取默认配色方案
     * @private
     */
    _getDefaultColorScheme() {
        return {
            accent1: '#0070C0',
            accent2: '#00B0F0',
            accent3: '#FFC000',
            accent4: '#FF0000',
            accent5: '#800080',
            accent6: '#008000',
            background1: '#FFFFFF',
            text1: '#363636'
        };
    }

    /**
     * 提取字体方案
     * @private
     */
    async _extractFontScheme(zip) {
        try {
            const themeXml = await zip.file('ppt/theme/theme1.xml')?.async('string');
            if (!themeXml) {
                return this._getDefaultFontScheme();
            }

            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(themeXml, 'text/xml');

            const fonts = {};

            // 提取拉丁字体
            const majorFont = xmlDoc.querySelector('a\\:majorFont a\\:latin');
            const minorFont = xmlDoc.querySelector('a\\:minorFont a\\:latin');

            if (majorFont) {
                fonts.major = majorFont.getAttribute('typeface') || 'Arial';
            }

            if (minorFont) {
                fonts.minor = minorFont.getAttribute('typeface') || 'Arial';
            }

            // 提取东亚字体（中文字体）
            const majorEastAsian = xmlDoc.querySelector('a\\:majorFont a\\:ea');
            const minorEastAsian = xmlDoc.querySelector('a\\:minorFont a\\:ea');

            if (majorEastAsian) {
                fonts.majorEastAsian = majorEastAsian.getAttribute('typeface');
            }

            if (minorEastAsian) {
                fonts.minorEastAsian = minorEastAsian.getAttribute('typeface');
            }

            // 如果没有提取到东亚字体，使用默认中文字体
            if (!fonts.majorEastAsian) fonts.major = 'Microsoft YaHei';
            else fonts.major = fonts.majorEastAsian;

            if (!fonts.minorEastAsian) fonts.minor = 'Microsoft YaHei';
            else fonts.minor = fonts.minorEastAsian;

            return fonts;

        } catch (error) {
            console.warn('提取字体方案失败:', error);
            return this._getDefaultFontScheme();
        }
    }

    /**
     * 获取默认字体方案
     * @private
     */
    _getDefaultFontScheme() {
        return {
            major: 'Microsoft YaHei',
            minor: 'Microsoft YaHei',
            body: 'Microsoft YaHei'
        };
    }

    /**
     * 提取版式信息
     * @private
     */
    async _extractLayouts(zip) {
        try {
            const layoutDefsXml = await zip.file('ppt/viewProps/viewProps.xml')?.async('string');
            const layouts = [];

            // 分析幻灯片母版和版式
            const slideLayoutsXml = await zip.file('ppt/slideLayouts/*.xml')?.async('string');

            // 读取所有幻灯片布局文件
            const layoutFiles = [];
            zip.file(/^ppt\/slideLayouts\/.*/).forEach(function (relativePath, file) {
                layoutFiles.push(file);
            });

            for (const layoutFile of layoutFiles) {
                try {
                    const layoutXml = await layoutFile.async('string');
                    const parser = new DOMParser();
                    const xmlDoc = parser.parseFromString(layoutXml, 'text/xml');

                    const layout = {
                        id: layoutFile.name.split('/').pop().replace('.xml', ''),
                        name: this._getXmlValue(xmlDoc, 'p:cSld', 'name') || '自定义版式',
                        type: this._determineLayoutType(xmlDoc)
                    };

                    layouts.push(layout);
                } catch (error) {
                    console.warn('解析版式失败:', layoutFile.name);
                }
            }

            return layouts.length > 0 ? layouts : this._getDefaultLayouts();

        } catch (error) {
            console.warn('提取版式信息失败:', error);
            return this._getDefaultLayouts();
        }
    }

    /**
     * 确定版式类型
     * @private
     */
    _determineLayoutType(xmlDoc) {
        // 根据版式内容判断类型
        const hasChart = xmlDoc.querySelector('p\\:graphicFrame a\\:graphic a\\:graphicData a\\:chart');
        if (hasChart) return 'chart';

        const hasImage = xmlDoc.querySelector('p\\:pic');
        if (hasImage) return 'image';

        const bodyContent = xmlDoc.querySelector('p\\:spTree');
        if (bodyContent) {
            // 统计内容框数量
            const shapes = xmlDoc.querySelectorAll('p\\:sp');
            if (shapes.length > 2) return 'two-column';
            return 'content';
        }

        return 'title';
    }

    /**
     * 获取默认版式
     * @private
     */
    _getDefaultLayouts() {
        return [
            { id: 'title-slide', name: '标题页', type: 'title' },
            { id: 'content-slide', name: '内容页', type: 'content' },
            { id: 'two-column', name: '双栏布局', type: 'two-column' },
            { id: 'chart-slide', name: '图表页', type: 'chart' }
        ];
    }

    /**
     * 分析幻灯片
     * @private
     */
    async _analyzeSlides(zip) {
        const slides = [];

        try {
            const slideFiles = [];
            zip.file(/^ppt\/slides\/slide\d+\.xml$/).forEach(function (relativePath, file) {
                slideFiles.push(file);
            });

            // 按文件名排序
            slideFiles.sort((a, b) => {
                const matchA = a.name.match(/slide(\d+)/);
                const matchB = b.name.match(/slide(\d+)/);
                if (!matchA || !matchB) return 0;
                const numA = parseInt(matchA[1]);
                const numB = parseInt(matchB[1]);
                return numA - numB;
            });

            for (const slideFile of slideFiles) {
                try {
                    const slideXml = await slideFile.async('string');
                    const parser = new DOMParser();
                    const xmlDoc = parser.parseFromString(slideXml, 'text/xml');

                    const match = slideFile.name.match(/slide(\d+)/);
                    const slide = {
                        id: slideFile.name,
                        number: match ? parseInt(match[1]) : 0,
                        title: this._extractSlideTitle(xmlDoc),
                        hasContent: this._hasContent(xmlDoc),
                        type: this._determineLayoutType(xmlDoc)
                    };

                    slides.push(slide);
                } catch (error) {
                    console.warn('解析幻灯片失败:', slideFile.name);
                }
            }

            return slides;

        } catch (error) {
            console.warn('分析幻灯片失败:', error);
            return [];
        }
    }

    /**
     * 提取幻灯片标题
     * @private
     */
    _extractSlideTitle(xmlDoc) {
        try {
            const titleShape = xmlDoc.querySelector('p\\:sp[p\\:style*=\'Title\']');
            if (titleShape) {
                const text = titleShape.querySelector('a\\:t');
                if (text) {
                    return text.textContent;
                }
            }
            return '幻灯片 ' + (this._extractSlideNumber(xmlDoc) || '');
        } catch (error) {
            return '未命名幻灯片';
        }
    }

    /**
     * 提取幻灯片编号
     * @private
     */
    _extractSlideNumber(xmlDoc) {
        try {
            const id = xmlDoc.querySelector('p\\:sld');
            return id ? id.getAttribute('id') : '';
        } catch (error) {
            return '';
        }
    }

    /**
     * 检查幻灯片是否有内容
     * @private
     */
    _hasContent(xmlDoc) {
        const shapes = xmlDoc.querySelectorAll('p\\:sp');
        return shapes.length > 2;
    }

    /**
     * 生成预览
     * @private
     */
    async _generatePreview(zip, basicInfo) {
        // 简化版预览生成
        // 实际项目中可以读取第一张幻灯片并生成截图

        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 150;
        const ctx = canvas.getContext('2d');

        // 绘制背景
        ctx.fillStyle = '#F0F0F0';
        ctx.fillRect(0, 0, 200, 150);

        // 绘制边框
        ctx.strokeStyle = '#CCCCCC';
        ctx.lineWidth = 2;
        ctx.strokeRect(5, 5, 190, 140);

        // 绘制文本
        ctx.fillStyle = '#666666';
        ctx.font = '14px Microsoft YaHei';
        ctx.textAlign = 'center';
        ctx.fillText(basicInfo.fileName, 100, 70);

        ctx.font = '12px Microsoft YaHei';
        ctx.fillText(`${basicInfo.slideCount} 张幻灯片`, 100, 95);

        return canvas.toDataURL('image/png');
    }

    /**
     * 生成案例ID
     * @private
     */
    _generateCaseId(fileName) {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 5);
        const namePart = fileName.replace('.pptx', '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        return `case-${namePart}-${timestamp}-${random}`;
    }

    /**
     * 获取XML元素值
     * @private
     */
    _getXmlValue(xmlDoc, tagName, attr = null) {
        try {
            const element = xmlDoc.querySelector(`${tagName}`);
            if (element) {
                return attr ? element.getAttribute(attr) : element.textContent;
            }
        } catch (error) {
            // 忽略错误
        }
        return null;
    }
}

// 导出案例分析器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CaseAnalyzer;
}
