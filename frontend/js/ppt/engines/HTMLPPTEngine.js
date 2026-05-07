/**
 * HTML PPT 生成引擎
 * 功能：生成HTML格式的PPT演示文稿，支持网络图片、图标、图表等
 */

class HTMLPPTEngine {
    constructor() {
        this.slideCounter = 0;
    }

    /**
     * 生成HTML PPT
     * @param {Object} content - PPT内容
     * @param {Object} styleConfig - 样式配置
     * @param {Object} options - 选项
     * @returns {Object} { success, html, downloadUrl, filename }
     */
    async generate(content, styleConfig = {}, options = {}) {
        console.log('🎨 [HTMLPPTEngine] 开始生成HTML PPT...');

        const defaultOptions = {
            author: 'SmartCity System',
            company: '智慧城市系统',
            subject: content.title || '演示文稿',
            theme: styleConfig.theme || 'modern-blue',
            enableCharts: true,
            enableIcons: true,
            enableImages: true
        };

        const config = { ...defaultOptions, ...options };

        try {
            // 生成HTML
            const html = this._generateHTML(content, config);

            // 创建Blob
            const blob = new Blob([html], { type: 'text/html' });
            const downloadUrl = URL.createObjectURL(blob);
            const filename = this._generateFilename(content);

            console.log('✅ [HTMLPPTEngine] HTML PPT生成完成');
            console.log(`   - 生成 ${this.slideCounter} 张幻灯片`);
            console.log(`   - 文件大小: ${(blob.size / 1024).toFixed(2)} KB`);

            return {
                success: true,
                html: html,
                blob: blob,
                downloadUrl: downloadUrl,
                filename: filename
            };

        } catch (error) {
            console.error('❌ [HTMLPPTEngine] 生成失败:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 生成HTML内容
     * @private
     */
    _generateHTML(content, config) {
        const slides = content.slides || [];
        this.slideCounter = slides.length;

        // 获取主题配置
        const theme = this._getTheme(config.theme);

        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${content.title || '演示文稿'}</title>

    <!-- 样式 -->
    <style>
        ${theme.css}

        /* 幻灯片容器 */
        .slide-container {
            width: 100%;
            max-width: 1200px;
            margin: 0 auto;
        }

        /* 幻灯片 */
        .slide {
            width: 100%;
            min-height: 675px;
            page-break-after: always;
            position: relative;
            background: white;
            margin-bottom: 20px;
        }

        /* 打印样式 */
        @media print {
            .slide {
                page-break-after: always;
                margin: 0;
            }
        }
    </style>

    <!-- 图标库 -->
    ${config.enableIcons ? '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">' : ''}

    <!-- 图表库 -->
    ${config.enableCharts ? '<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>' : ''}
</head>

<body>
    <div class="slide-container">
        ${slides.map((slide, index) => this._generateSlideHTML(slide, index, config)).join('\n')}
    </div>

    ${config.enableCharts ? this._generateChartScript(slides, config) : ''}
</body>
</html>`;
    }

    /**
     * 生成单张幻灯片HTML
     * @private
     */
    _generateSlideHTML(slide, index, config) {
        const slideType = slide.type || 'content';

        switch (slideType) {
            case 'title':
                return this._generateTitleSlide(slide, config);
            case 'content':
                return this._generateContentSlide(slide, config);
            case 'section':
                return this._generateSectionSlide(slide, config);
            case 'image':
                return this._generateImageSlide(slide, config);
            case 'chart':
                return this._generateChartSlide(slide, config);
            default:
                return this._generateContentSlide(slide, config);
        }
    }

    /**
     * 生成标题页
     * @private
     */
    _generateTitleSlide(slide, config) {
        const theme = this._getTheme(config.theme);

        return `
        <div class="slide slide-title" style="background: ${theme.title.background};">
            <div class="slide-content" style="${theme.title.contentStyle}">
                <h1 class="slide-title-text" style="${theme.title.titleStyle}">
                    ${this._escapeHtml(slide.title)}
                </h1>
                ${slide.subtitle ? `<p class="slide-subtitle" style="${theme.title.subtitleStyle}">${this._escapeHtml(slide.subtitle)}</p>` : ''}
                ${slide.footer ? `<p class="slide-footer" style="${theme.title.footerStyle}">${this._escapeHtml(slide.footer)}</p>` : ''}
                ${slide.author ? `<p class="slide-author" style="${theme.title.authorStyle}">汇报人：${this._escapeHtml(slide.author)}</p>` : ''}
                ${slide.date ? `<p class="slide-date" style="${theme.title.dateStyle}">${this._escapeHtml(slide.date)}</p>` : ''}
            </div>
            ${config.enableIcons ? '<div class="slide-decoration"><i class="fas fa-building"></i></div>' : ''}
        </div>`;
    }

    /**
     * 生成内容页
     * @private
     */
    _generateContentSlide(slide, config) {
        const theme = this._getTheme(config.theme);
        const content = slide.content || [];

        return `
        <div class="slide slide-content" style="background: ${theme.content.background};">
            <div class="slide-header" style="${theme.content.headerStyle}">
                <h2 class="slide-number" style="${theme.content.numberStyle}">${this._getSlideNumber(slide)}</h2>
                <h1 class="slide-title-text" style="${theme.content.titleStyle}">${this._escapeHtml(slide.title)}</h1>
            </div>

            <div class="slide-body" style="${theme.content.bodyStyle}">
                ${this._generateContentItems(content, slide.title, config)}
            </div>

            ${theme.content.footer ? `<div class="slide-footer-line" style="${theme.content.footerStyle}"></div>` : ''}
        </div>`;
    }

    /**
     * 生成章节页
     * @private
     */
    _generateSectionSlide(slide, config) {
        const theme = this._getTheme(config.theme);

        return `
        <div class="slide slide-section" style="background: ${theme.section.background};">
            <div class="slide-content" style="${theme.section.contentStyle}">
                <h1 class="section-number" style="${theme.section.numberStyle}">${this._getSlideNumber(slide)}</h1>
                <h1 class="section-title" style="${theme.section.titleStyle}">${this._escapeHtml(slide.title)}</h1>
                ${slide.description ? `<p class="section-description" style="${theme.section.descriptionStyle}">${this._escapeHtml(slide.description)}</p>` : ''}
                ${config.enableIcons ? '<div class="section-icon"><i class="fas fa-chevron-right"></i></div>' : ''}
            </div>
        </div>`;
    }

    /**
     * 生成图片页
     * @private
     */
    _generateImageSlide(slide, config) {
        const theme = this._getTheme(config.theme);
        const imageUrl = slide.imageUrl || this._getImageUrl(slide.title);

        return `
        <div class="slide slide-image" style="background: ${theme.image.background};">
            <div class="slide-header" style="${theme.image.headerStyle}">
                <h1 class="slide-title-text" style="${theme.image.titleStyle}">${this._escapeHtml(slide.title)}</h1>
            </div>

            <div class="slide-body" style="${theme.image.bodyStyle}">
                <img src="${imageUrl}" alt="${this._escapeHtml(slide.title)}" style="max-width: 100%; max-height: 500px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                ${slide.caption ? `<p class="image-caption" style="${theme.image.captionStyle}">${this._escapeHtml(slide.caption)}</p>` : ''}
            </div>
        </div>`;
    }

    /**
     * 生成图表页
     * @private
     */
    _generateChartSlide(slide, config) {
        const theme = this._getTheme(config.theme);
        const chartId = `chart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        return `
        <div class="slide slide-chart" style="background: ${theme.chart.background};">
            <div class="slide-header" style="${theme.chart.headerStyle}">
                <h1 class="slide-title-text" style="${theme.chart.titleStyle}">${this._escapeHtml(slide.title)}</h1>
            </div>

            <div class="slide-body" style="${theme.chart.bodyStyle}">
                <canvas id="${chartId}" style="max-height: 450px;"></canvas>
                ${slide.chartData ? this._generateChartDataAttribute(chartId, slide.chartData, slide.chartType) : ''}
            </div>
        </div>`;
    }

    /**
     * 生成内容项目
     * @private
     */
    _generateContentItems(content, slideTitle, config) {
        if (!content || content.length === 0) {
            return '<p style="color: #999;">暂无内容</p>';
        }

        return content.map((item, index) => {
            if (item.type === 'bullet' || Array.isArray(item.points)) {
                return this._generateBulletList(item, config, index);
            } else if (item.type === 'text') {
                return `<p style="margin-bottom: 12px; line-height: 1.6; font-size: 18px; color: #333;">${this._escapeHtml(item.text)}</p>`;
            } else if (item.type === 'image') {
                return this._generateImageItem(item, config, index);
            } else if (item.type === 'quote') {
                return this._generateQuoteBlock(item, config);
            } else {
                return `<p style="margin-bottom: 12px;">${this._escapeHtml(JSON.stringify(item))}</p>`;
            }
        }).join('\n');
    }

    /**
     * 生成项目符号列表
     * @private
     */
    _generateBulletList(item, config, index) {
        const points = item.points || [];
        const icon = this._getBulletIcon(config.theme);

        return `
        <ul class="bullet-list" style="list-style: none; padding: 0; margin-bottom: 16px;">
            ${points.map((point, i) => `
                <li class="bullet-item" style="margin-bottom: 12px; padding-left: 24px; position: relative;">
                    ${config.enableIcons ? `<span class="bullet-icon" style="position: absolute; left: 0; color: ${this._getBulletColor(config.theme)};"><i class="${icon}"></i></span>` : '<span style="position: absolute; left: 0; color: #007bff;">•</span>'}
                    <span style="font-size: 18px; line-height: 1.6; color: #333;">${this._escapeHtml(point)}</span>
                </li>
            `).join('')}
        </ul>`;
    }

    /**
     * 生成引用块
     * @private
     */
    _generateQuoteBlock(item, config) {
        return `
        <blockquote style="margin: 20px 0; padding: 16px 20px; border-left: 4px solid #007bff; background: #f8f9fa; border-radius: 4px;">
            <p style="margin: 0; font-size: 18px; line-height: 1.6; color: #495057; font-style: italic;">
                "${this._escapeHtml(item.text)}"
            </p>
            ${item.author ? `<cite style="display: block; margin-top: 12px; font-size: 14px; color: #6c757d;">—— ${this._escapeHtml(item.author)}</cite>` : ''}
        </blockquote>`;
    }

    /**
     * 生成图片项目
     * @private
     */
    _generateImageItem(item, config, index) {
        const imageUrl = item.url || this._getImageUrl(item.alt || item.caption);
        return `
        <div style="margin: 20px 0; text-align: center;">
            <img src="${imageUrl}" alt="${this._escapeHtml(item.alt)}" style="max-width: 100%; max-height: 300px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            ${item.caption ? `<p style="margin-top: 8px; font-size: 14px; color: #666;">${this._escapeHtml(item.caption)}</p>` : ''}
        </div>`;
    }

    /**
     * 生成图表数据属性
     * @private
     */
    _generateChartDataAttribute(chartId, chartData, chartType) {
        const data = JSON.stringify(chartData);
        return `<script type="application/json" data-chart-id="${chartId}" data-chart-type="${chartType}">${data}</script>`;
    }

    /**
     * 生成图表初始化脚本
     * @private
     */
    _generateChartScript(slides, config) {
        const chartSlides = slides.filter(s => s.type === 'chart');

        if (chartSlides.length === 0) return '';

        return `
        <script>
            (function() {
                ${chartSlides.map((slide, index) => {
                    const chartId = `chart-${index}`;
                    return `
                    // 图表 ${index + 1}
                    const ctx${index} = document.getElementById('${chartId}');
                    if (ctx${index}) {
                        const chartData${index} = JSON.parse(ctx${index}.nextElementSibling.textContent);
                        new Chart(ctx${index}, {
                            type: slide.chartType || 'bar',
                            data: chartData${index},
                            options: {
                                responsive: true,
                                maintainAspectRatio: true,
                                plugins: {
                                    legend: {
                                        position: 'bottom'
                                    }
                                }
                            }
                        });
                    }
                    `;
                }).join('\n')}
            })();
        </script>`;
    }

    /**
     * 获取主题配置
     * @private
     */
    _getTheme(themeName) {
        const themes = {
            'modern-blue': {
                css: this._getModernBlueCSS(),
                title: {
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    contentStyle: 'color: white; text-align: center; padding: 80px 40px;',
                    titleStyle: 'font-size: 48px; font-weight: bold; margin: 0 0 20px 0;',
                    subtitleStyle: 'font-size: 24px; margin: 0 0 10px 0; opacity: 0.9;',
                    footerStyle: 'font-size: 18px; margin: 0 0 30px 0; opacity: 0.8;',
                    authorStyle: 'font-size: 16px; margin: 5px 0;',
                    dateStyle: 'font-size: 16px; margin: 5px 0;'
                },
                content: {
                    background: 'white',
                    headerStyle: 'padding: 30px 40px 20px 40px; border-bottom: 3px solid #667eea;',
                    numberStyle: 'font-size: 14px; color: #999; margin: 0; float: left; margin-right: 15px;',
                    titleStyle: 'font-size: 28px; color: #333; margin: 0;',
                    bodyStyle: 'padding: 40px;',
                    footerStyle: 'border-top: 1px solid #e0e0e0; margin-top: 30px;'
                },
                section: {
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    contentStyle: 'text-align: center; padding: 80px 40px; color: white; position: relative;',
                    numberStyle: 'font-size: 64px; font-weight: bold; opacity: 0.3; margin: 0;',
                    titleStyle: 'font-size: 36px; font-weight: bold; margin: 10px 0;',
                    descriptionStyle: 'font-size: 20px; opacity: 0.9;'
                }
            }
        };

        return themes[themeName] || themes['modern-blue'];
    }

    /**
     * 获取现代蓝色主题CSS
     * @private
     */
    _getModernBlueCSS() {
        return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif;
            background: #f5f5f5;
        }

        .slide {
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .slide-decoration {
            position: absolute;
            top: 40px;
            right: 40px;
            font-size: 60px;
            opacity: 0.1;
        }

        .section-icon {
            text-align: center;
            font-size: 48px;
            margin-top: 20px;
            opacity: 0.5;
        }

        .bullet-list {
            list-style: none;
        }

        .bullet-icon {
            margin-right: 8px;
        }

        /* 标题动画 */
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(-20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .slide-title-text {
            animation: slideIn 0.5s ease-out;
        }
        `;
    }

    /**
     * 获取项目符号图标
     * @private
     */
    _getBulletIcon(theme) {
        const icons = {
            'modern-blue': 'fa-chevron-right',
            'green': 'fa-leaf',
            'red': 'fa-fire',
            'purple': 'fa-star'
        };
        return icons[theme] || icons['modern-blue'];
    }

    /**
     * 获取项目符号颜色
     * @private
     */
    _getBulletColor(theme) {
        const colors = {
            'modern-blue': '#667eea',
            'green': '#28a745',
            'red': '#dc3545',
            'purple': '#6f42c1'
        };
        return colors[theme] || colors['modern-blue'];
    }

    /**
     * 获取图片URL（使用免费的图片服务）
     * @private
     */
    _getImageUrl(keyword) {
        // 使用 Unsplash 提供的免费图片
        const encodedKeyword = encodeURIComponent(keyword + ' technology city');
        return `https://source.unsplash.com/1600x900/?${encodedKeyword}&auto=format&fit=crop`;
    }

    /**
     * 获取幻灯片编号
     * @private
     */
    _getSlideNumber(slide) {
        const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
                              'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
                              'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX'];
        return romanNumerals[0] || 'I';
    }

    /**
     * HTML转义
     * @private
     */
    _escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 生成文件名
     * @private
     */
    _generateFilename(content) {
        const title = (content.title || '演示').replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_');
        const date = new Date().toISOString().split('T')[0];
        return `${title}_PPT_${date}.html`;
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HTMLPPTEngine;
} else if (typeof window !== 'undefined') {
    window.HTMLPPTEngine = HTMLPPTEngine;
}
