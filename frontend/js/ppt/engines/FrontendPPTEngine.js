/**
 * 前端PPT生成引擎
 * 使用PptxGenJS在浏览器中生成PPT文件
 */

class FrontendPPTEngine {
    constructor() {
        this.name = 'FrontendPPT生成引擎';
        this.version = '1.0.0';
        this.pptx = null;
    }

    /**
     * 生成PPT
     * @param {Object} content - PPT内容
     * @param {Object} styleConfig - 样式配置
     * @param {Object} options - 生成选项
     * @returns {Promise<Blob>} PPT文件Blob
     */
    async generate(content, styleConfig, options = {}) {
        console.log('🎨 [FrontendPPTEngine] 开始生成PPT...');

        const defaultOptions = {
            author: 'SmartCity System',
            company: '智慧城市系统',
            subject: content.title || '智慧城市解决方案',
            masterSlide: null
        };

        const config = { ...defaultOptions, ...options };

        try {
            // 检查PptxGenJS是否加载（兼容多种命名方式）
            const PptxConstructor = window.PptxGenJS || window.PPTXGenJS || window.pptxgen;

            if (!PptxConstructor) {
                console.error('❌ [FrontendPPTEngine] PptxGenJS库未加载');
                console.log('🔍 可用的全局变量（P开头）:',
                    Object.keys(window).filter(k => k.startsWith('P')).join(', '));
                throw new Error('PptxGenJS库未加载，请确保引入了PptxGenJS');
            }

            console.log('✅ [FrontendPPTEngine] PptxGenJS已加载，构造函数:', PptxConstructor.name);

            // 创建PPT对象
            this.pptx = new PptxConstructor();

            // 设置元数据
            this._setMetadata(config);

            // 设置幻灯片尺寸
            this._setSlideSize(styleConfig);

            // 生成幻灯片
            if (content.slides && content.slides.length > 0) {
                await this._generateSlides(content.slides, styleConfig);
            } else {
                throw new Error('PPT内容为空，没有幻灯片数据');
            }

            // 生成文件
            const blob = await this._generateBlob();

            console.log('✅ [FrontendPPTEngine] PPT生成完成');
            return blob;

        } catch (error) {
            console.error('❌ [FrontendPPTEngine] 生成失败:', error);
            throw error;
        }
    }

    /**
     * 设置元数据
     * @private
     */
    _setMetadata(config) {
        this.pptx.author = config.author;
        this.pptx.company = config.company;
        this.pptx.subject = config.subject;
        this.pptx.title = config.subject;
    }

    /**
     * 设置幻灯片尺寸
     * @private
     */
    _setSlideSize(styleConfig) {
        if (styleConfig.slideSize) {
            this.pptx.layout = styleConfig.slideSize.name || 'LAYOUT_16x9';
        } else {
            this.pptx.layout = 'LAYOUT_16x9';
        }
    }

    /**
     * 生成所有幻灯片
     * @private
     */
    async _generateSlides(slides, styleConfig) {
        console.log(`📄 [FrontendPPTEngine] 生成 ${slides.length} 张幻灯片...`);

        for (let i = 0; i < slides.length; i++) {
            const slideData = slides[i];
            console.log(`  - 生成第 ${i + 1} 张幻灯片: ${slideData.title || '未命名'}`);

            const slide = this.pptx.addSlide();

            // 应用背景
            this._applyBackground(slide, slideData, styleConfig);

            // 应用版式
            await this._applyLayout(slide, slideData, styleConfig);
        }
    }

    /**
     * 应用背景
     * @private
     */
    _applyBackground(slide, slideData, styleConfig) {
        // 获取背景配置
        let background = slideData.background;

        // 如果幻灯片没有背景，使用版式背景
        if (!background && slideData.layoutId) {
            const layout = this._findLayout(slideData.layoutId, styleConfig);
            background = layout?.background;
        }

        // 如果没有背景，使用默认白色背景
        if (!background) {
            background = { type: 'solid', color: '#FFFFFF' };
        }

        // 应用背景
        if (background.type === 'solid') {
            slide.background = { color: background.color.replace('#', '') };
        } else if (background.type === 'gradient') {
            // PptxGenJS不支持渐变背景，使用主色调
            const primaryColor = styleConfig.colors?.primary || '#0070C0';
            slide.background = { color: primaryColor.replace('#', '') };
        } else if (background.type === 'image') {
            // 背景图片需要特殊处理
            // 这里暂时使用主色调
            slide.background = { color: 'FFFFFF' };
        }
    }

    /**
     * 应用版式
     * @private
     */
    async _applyLayout(slide, slideData, styleConfig) {
        const layoutType = slideData.type || slideData.layoutType || 'content';

        switch (layoutType) {
            case 'title':
                await this._applyTitleLayout(slide, slideData, styleConfig);
                break;
            case 'content':
                await this._applyContentLayout(slide, slideData, styleConfig);
                break;
            case 'two-column':
                await this._applyTwoColumnLayout(slide, slideData, styleConfig);
                break;
            case 'image-left':
            case 'image-right':
                await this._applyImageLayout(slide, slideData, styleConfig);
                break;
            case 'chart':
                await this._applyChartLayout(slide, slideData, styleConfig);
                break;
            case 'section-divider':
                await this._applySectionDividerLayout(slide, slideData, styleConfig);
                break;
            default:
                await this._applyContentLayout(slide, slideData, styleConfig);
        }
    }

    /**
     * 应用标题页版式
     * @private
     */
    async _applyTitleLayout(slide, slideData, styleConfig) {
        const titleFont = PPTUtils.getFontConfig(styleConfig, 'title');
        const subtitleFont = PPTUtils.getFontConfig(styleConfig, 'subtitle');

        // 添加标题
        if (slideData.title) {
            slide.addText(slideData.title, {
                x: 0.5, y: 2.5, w: 9, h: 1.5,
                fontSize: titleFont.size,
                fontFamily: titleFont.name,
                bold: titleFont.bold,
                color: titleFont.color.replace('#', ''),
                align: 'center',
                valign: 'middle'
            });
        }

        // 添加副标题
        if (slideData.subtitle) {
            slide.addText(slideData.subtitle, {
                x: 0.5, y: 4.2, w: 9, h: 0.8,
                fontSize: subtitleFont.size,
                fontFamily: subtitleFont.name,
                color: subtitleFont.color.replace('#', ''),
                align: 'center',
                valign: 'middle'
            });
        }

        // 添加页脚
        if (slideData.footer) {
            slide.addText(slideData.footer, {
                x: 0.5, y: 7, w: 9, h: 0.3,
                fontSize: 12,
                color: 'FFFFFF',
                align: 'center'
            });
        }
    }

    /**
     * 应用内容页版式
     * @private
     */
    async _applyContentLayout(slide, slideData, styleConfig) {
        const titleFont = PPTUtils.getFontConfig(styleConfig, 'title');
        const bodyFont = PPTUtils.getFontConfig(styleConfig, 'body');
        const bulletFont = PPTUtils.getFontConfig(styleConfig, 'bullet');

        // 添加标题栏
        const primaryColor = styleConfig.colors?.primary || '#0070C0';
        slide.addShape('rect', {
            x: 0, y: 0, w: 10, h: 1.2,
            fill: { color: primaryColor.replace('#', '') }
        });

        // 添加标题
        if (slideData.title) {
            slide.addText(slideData.title, {
                x: 0.5, y: 0.3, w: 9, h: 0.7,
                fontSize: titleFont.size,
                fontFamily: titleFont.name,
                bold: titleFont.bold,
                color: 'FFFFFF',
                align: 'left'
            });
        }

        // 添加内容
        if (slideData.content && slideData.content.length > 0) {
            slideData.content.forEach((item, index) => {
                const y = 1.5 + index * 0.5;

                if (item.type === 'bullet') {
                    // 项目符号列表
                    const bulletPoints = item.points || [];
                    const text = bulletPoints.map(point => ({
                        text: point,
                        options: { bullet: true }
                    }));

                    slide.addText(text, {
                        x: 0.5, y: 1.5, w: 9, h: bulletPoints.length * 0.5,
                        fontSize: bulletFont.size,
                        fontFamily: bulletFont.name,
                        color: bulletFont.color.replace('#', '')
                    });
                } else if (item.type === 'text') {
                    // 普通文本
                    slide.addText(item.text, {
                        x: 0.5, y: 1.5, w: 9, h: 1,
                        fontSize: bodyFont.size,
                        fontFamily: bodyFont.name,
                        color: bodyFont.color.replace('#', '')
                    });
                } else if (item.type === 'image') {
                    // 图片
                    if (item.dataUrl) {
                        slide.addImage({
                            data: item.dataUrl,
                            x: item.position?.x || 0.5,
                            y: item.position?.y || 1.5,
                            w: item.position?.w || 4,
                            h: item.position?.h || 3
                        });
                    }
                }
            });
        }
    }

    /**
     * 应用双栏布局
     * @private
     */
    async _applyTwoColumnLayout(slide, slideData, styleConfig) {
        const titleFont = PPTUtils.getFontConfig(styleConfig, 'title');
        const bodyFont = PPTUtils.getFontConfig(styleConfig, 'body');

        // 添加标题栏
        const primaryColor = styleConfig.colors?.primary || '#0070C0';
        slide.addShape('rect', {
            x: 0, y: 0, w: 10, h: 1.2,
            fill: { color: primaryColor.replace('#', '') }
        });

        // 添加标题
        if (slideData.title) {
            slide.addText(slideData.title, {
                x: 0.5, y: 0.3, w: 9, h: 0.7,
                fontSize: titleFont.size,
                fontFamily: titleFont.name,
                bold: titleFont.bold,
                color: 'FFFFFF'
            });
        }

        // 添加左右两栏内容
        if (slideData.content && slideData.content.length >= 2) {
            // 左栏
            const leftContent = slideData.content[0];
            if (leftContent.text) {
                slide.addText(leftContent.text, {
                    x: 0.5, y: 1.5, w: 4.25, h: 5.5,
                    fontSize: bodyFont.size,
                    fontFamily: bodyFont.name,
                    color: bodyFont.color.replace('#', '')
                });
            }

            // 右栏
            const rightContent = slideData.content[1];
            if (rightContent.text) {
                slide.addText(rightContent.text, {
                    x: 5.25, y: 1.5, w: 4.25, h: 5.5,
                    fontSize: bodyFont.size,
                    fontFamily: bodyFont.name,
                    color: bodyFont.color.replace('#', '')
                });
            }
        }
    }

    /**
     * 应用图片布局
     * @private
     */
    async _applyImageLayout(slide, slideData, styleConfig) {
        const titleFont = PPTUtils.getFontConfig(styleConfig, 'title');
        const bodyFont = PPTUtils.getFontConfig(styleConfig, 'body');

        // 添加标题栏
        const primaryColor = styleConfig.colors?.primary || '#0070C0';
        slide.addShape('rect', {
            x: 0, y: 0, w: 10, h: 1.2,
            fill: { color: primaryColor.replace('#', '') }
        });

        // 添加标题
        if (slideData.title) {
            slide.addText(slideData.title, {
                x: 0.5, y: 0.3, w: 9, h: 0.7,
                fontSize: titleFont.size,
                fontFamily: titleFont.name,
                bold: titleFont.bold,
                color: 'FFFFFF'
            });
        }

        // 添加图片和文本
        if (slideData.content && slideData.content.length > 0) {
            slideData.content.forEach(item => {
                if (item.type === 'image' && item.dataUrl) {
                    slide.addImage({
                        data: item.dataUrl,
                        x: item.position?.x || 0.5,
                        y: item.position?.y || 1.5,
                        w: item.position?.w || 4.5,
                        h: item.position?.h || 5.5
                    });
                } else if (item.type === 'text' && item.text) {
                    slide.addText(item.text, {
                        x: item.position?.x || 5.5,
                        y: item.position?.y || 1.5,
                        w: item.position?.w || 4,
                        h: item.position?.h || 5.5,
                        fontSize: bodyFont.size,
                        fontFamily: bodyFont.name,
                        color: bodyFont.color.replace('#', '')
                    });
                }
            });
        }
    }

    /**
     * 应用图表布局
     * @private
     */
    async _applyChartLayout(slide, slideData, styleConfig) {
        const titleFont = PPTUtils.getFontConfig(styleConfig, 'title');

        // 添加标题栏
        const primaryColor = styleConfig.colors?.primary || '#0070C0';
        slide.addShape('rect', {
            x: 0, y: 0, w: 10, h: 1.2,
            fill: { color: primaryColor.replace('#', '') }
        });

        // 添加标题
        if (slideData.title) {
            slide.addText(slideData.title, {
                x: 0.5, y: 0.3, w: 9, h: 0.7,
                fontSize: titleFont.size,
                fontFamily: titleFont.name,
                bold: titleFont.bold,
                color: 'FFFFFF'
            });
        }

        // 添加图表
        if (slideData.chart) {
            const chart = slideData.chart;
            const chartData = this._prepareChartData(chart);

            if (chart.type === 'bar') {
                slide.addChart('bar', chartData, {
                    x: 1, y: 1.5, w: 8, h: 5,
                    chartColors: [
                        styleConfig.colors?.primary?.replace('#', '') || '0070C0',
                        styleConfig.colors?.secondary?.replace('#', '') || '00B0F0'
                    ]
                });
            } else if (chart.type === 'pie') {
                slide.addChart('pie', chartData, {
                    x: 1, y: 1.5, w: 8, h: 5
                });
            } else if (chart.type === 'line') {
                slide.addChart('line', chartData, {
                    x: 1, y: 1.5, w: 8, h: 5
                });
            }
        }
    }

    /**
     * 应用章节分隔页版式
     * @private
     */
    async _applySectionDividerLayout(slide, slideData, styleConfig) {
        const primaryColor = styleConfig.colors?.primary || '#0070C0';

        // 添加背景（使用主色调）
        slide.background = { color: primaryColor.replace('#', '') };

        // 添加章节编号
        if (slideData.sectionNumber) {
            slide.addText(slideData.sectionNumber, {
                x: 0.5, y: 2.5, w: 9, h: 1,
                fontSize: 72,
                color: 'FFFFFF',
                align: 'center',
                opacity: 0.3
            });
        }

        // 添加章节标题
        if (slideData.title) {
            slide.addText(slideData.title, {
                x: 0.5, y: 3.5, w: 9, h: 1.5,
                fontSize: 44,
                color: 'FFFFFF',
                align: 'center',
                bold: true
            });
        }
    }

    /**
     * 准备图表数据
     * @private
     */
    _prepareChartData(chart) {
        const data = chart.data;

        if (chart.type === 'bar' || chart.type === 'column') {
            return [
                {
                    name: data.labels[0] || 'Series 1',
                    labels: data.labels,
                    values: data.datasets[0].data
                }
            ];
        } else if (chart.type === 'pie') {
            return data.labels.map((label, i) => ({
                name: label,
                values: [data.datasets[0].data[i]]
            }));
        } else if (chart.type === 'line') {
            return [
                {
                    name: data.datasets[0].label || 'Series 1',
                    labels: data.labels,
                    values: data.datasets[0].data
                }
            ];
        }

        return [];
    }

    /**
     * 查找版式
     * @private
     */
    _findLayout(layoutId, styleConfig) {
        if (styleConfig.layouts) {
            return styleConfig.layouts.find(l => l.id === layoutId);
        }
        return null;
    }

    /**
     * 生成Blob
     * @private
     */
    async _generateBlob() {
        return await this.pptx.write({ outputType: 'blob' });
    }

    /**
     * 预览PPT（生成预览图）
     * @param {Object} content - PPT内容
     * @param {Object} styleConfig - 样式配置
     * @returns {Promise<Array<string>>} 预览图URL数组
     */
    async preview(content, styleConfig) {
        console.log('👁️ [FrontendPPTEngine] 生成PPT预览...');

        const previews = [];

        for (let i = 0; i < content.slides.length; i++) {
            const slideData = content.slides[i];
            const preview = PPTUtils.generateSlidePreview(slideData);
            previews.push(preview);
        }

        console.log(`✅ [FrontendPPTEngine] 生成了 ${previews.length} 张预览图`);
        return previews;
    }
}

// 导出前端PPT生成引擎
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FrontendPPTEngine;
}

// Browser environment: export to global
if (typeof window !== 'undefined') {
    window.FrontendPPTEngine = FrontendPPTEngine;
}
