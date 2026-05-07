/**
 * PPT工具类
 * 提供PPT相关的通用工具函数
 */

class PPTUtils {
    /**
     * 将RGB值转换为十六进制颜色
     * @param {number} r - Red (0-255)
     * @param {number} g - Green (0-255)
     * @param {number} b - Blue (0-255)
     * @returns {string} 十六进制颜色值 (如 "#FF0000")
     */
    static rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(x => {
            const hex = x.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('');
    }

    /**
     * 将十六进制颜色转换为RGB对象
     * @param {string} hex - 十六进制颜色值 (如 "#FF0000" 或 "FF0000")
     * @returns {Object} RGB对象 {r, g, b}
     */
    static hexToRgb(hex) {
        let hexValue = hex.replace('#', '');

        // 处理缩写形式 (如 "F00")
        if (hexValue.length === 3) {
            hexValue = hexValue.split('').map(c => c + c).join('');
        }

        const r = parseInt(hexValue.substr(0, 2), 16);
        const g = parseInt(hexValue.substr(2, 2), 16);
        const b = parseInt(hexValue.substr(4, 2), 16);

        return { r, g, b };
    }

    /**
     * 将ARGB转换为RGB (处理带alpha通道的颜色)
     * @param {string} argb - ARGB颜色值
     * @returns {string} RGB十六进制颜色值
     */
    static argbToRgb(argb) {
        if (argb.length === 8) {
            return '#' + argb.substr(2);
        }
        return argb;
    }

    /**
     * 解析PPT中的颜色值
     * @param {string} colorValue - PPT XML中的颜色值
     * @returns {string} 十六进制颜色值
     */
    static parsePPTColor(colorValue) {
        if (!colorValue) return '#000000';

        // 处理不同格式的颜色值
        if (colorValue.startsWith('#')) {
            return colorValue;
        }

        // 处理ARGB格式
        if (colorValue.length === 8) {
            return '#' + colorValue.substr(2);
        }

        return '#' + colorValue;
    }

    /**
     * 生成幻灯片预览图
     * @param {Object} slideData - 幻灯片数据
     * @param {number} width - 预览图宽度
     * @param {number} height - 预览图高度
     * @returns {string} Data URL格式的图片
     */
    static generateSlidePreview(slideData, width = 200, height = 150) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // 绘制背景
        if (slideData.background) {
            if (slideData.background.type === 'gradient') {
                const gradient = ctx.createLinearGradient(0, 0, 0, height);
                slideData.background.stops.forEach(stop => {
                    gradient.addColorStop(stop.position / 100, stop.color);
                });
                ctx.fillStyle = gradient;
            } else {
                ctx.fillStyle = slideData.background.color || '#FFFFFF';
            }
            ctx.fillRect(0, 0, width, height);
        }

        // 绘制标题（简化版）
        if (slideData.title) {
            ctx.fillStyle = '#000000';
            ctx.font = '14px Microsoft YaHei';
            ctx.textAlign = 'center';
            ctx.fillText(slideData.title.substring(0, 20), width / 2, height / 2);
        }

        return canvas.toDataURL('image/png');
    }

    /**
     * 下载文件
     * @param {Blob} blob - 文件数据
     * @param {string} filename - 文件名
     */
    static downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * 格式化文件大小
     * @param {number} bytes - 文件大小（字节）
     * @returns {string} 格式化后的文件大小
     */
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 B';

        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
    }

    /**
     * 验证PPT文件格式
     * @param {File} file - 文件对象
     * @returns {boolean} 是否为有效的PPT文件
     */
    static isValidPPTFile(file) {
        const validTypes = [
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'application/vnd.ms-powerpoint'
        ];

        const validExtensions = ['.pptx', '.ppt'];
        const fileName = file.name.toLowerCase();

        return validTypes.includes(file.type) ||
               validExtensions.some(ext => fileName.endsWith(ext));
    }

    /**
     * 深度克隆对象
     * @param {Object} obj - 要克隆的对象
     * @returns {Object} 克隆后的对象
     */
    static deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    /**
     * 合并样式配置
     * @param {Object} baseStyle - 基础样式
     * @param {Object} customStyle - 自定义样式
     * @returns {Object} 合并后的样式
     */
    static mergeStyle(baseStyle, customStyle) {
        const merged = this.deepClone(baseStyle);

        if (customStyle) {
            Object.keys(customStyle).forEach(key => {
                if (typeof customStyle[key] === 'object' && !Array.isArray(customStyle[key])) {
                    merged[key] = { ...merged[key], ...customStyle[key] };
                } else {
                    merged[key] = customStyle[key];
                }
            });
        }

        return merged;
    }

    /**
     * 从样式配置中获取字体配置
     * @param {Object} styleConfig - 样式配置
     * @param {string} type - 字体类型 (title/subtitle/body/bullet)
     * @returns {Object} 字体配置
     */
    static getFontConfig(styleConfig, type = 'body') {
        return styleConfig.fonts[type] || styleConfig.fonts.body;
    }

    /**
     * 将英寸转换为点数
     * @param {number} inches - 英寸值
     * @returns {number} 点数
     */
    static inchesToPoints(inches) {
        return inches * 72;
    }

    /**
     * 将厘米转换为英寸
     * @param {number} cm - 厘米值
     * @returns {number} 英寸值
     */
    static cmToInches(cm) {
        return cm / 2.54;
    }

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID
     */
    static generateId() {
        return 'ppt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 防抖函数
     * @param {Function} func - 要防抖的函数
     * @param {number} wait - 等待时间（毫秒）
     * @returns {Function} 防抖后的函数
     */
    static debounce(func, wait = 300) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * 节流函数
     * @param {Function} func - 要节流的函数
     * @param {number} limit - 时间间隔（毫秒）
     * @returns {Function} 节流后的函数
     */
    static throttle(func, limit = 300) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * 将颜色转换为更亮或更暗的版本
     * @param {string} hex - 十六进制颜色
     * @param {number} percent - 调整百分比 (正数变亮，负数变暗)
     * @returns {string} 调整后的颜色
     */
    static adjustColorBrightness(hex, percent) {
        const rgb = this.hexToRgb(hex);

        const adjust = (value) => {
            const adjusted = value * (1 + percent / 100);
            return Math.max(0, Math.min(255, adjusted));
        };

        const r = adjust(rgb.r);
        const g = adjust(rgb.g);
        const b = adjust(rgb.b);

        return this.rgbToHex(
            Math.round(r),
            Math.round(g),
            Math.round(b)
        );
    }

    /**
     * 检查颜色是否为浅色
     * @param {string} hex - 十六进制颜色
     * @returns {boolean} 是否为浅色
     */
    static isLightColor(hex) {
        const rgb = this.hexToRgb(hex);
        const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
        return brightness > 128;
    }

    /**
     * 获取对比色（用于文本颜色）
     * @param {string} hex - 背景颜色
     * @returns {string} 对比色（黑色或白色）
     */
    static getContrastColor(hex) {
        return this.isLightColor(hex) ? '#000000' : '#FFFFFF';
    }

    /**
     * 将Markdown文本转换为slides结构
     * @param {string} markdown - Markdown格式的PPT内容
     * @param {Object} projectData - 项目数据
     * @returns {Array} slides数组
     */
    static parseMarkdownToSlides(markdown, projectData = {}) {
        if (!markdown) return [];

        const slides = [];
        const lines = markdown.split('\n');
        let currentSlide = null;
        let currentContent = [];
        let slideIndex = 0;

        // 辅助函数：创建标题页
        const createTitleSlide = (title, subtitle = '') => ({
            type: 'title',
            title: title || projectData.name || '演示文稿',
            subtitle: subtitle || projectData.scenarioType || '',
            footer: new Date().toLocaleDateString('zh-CN')
        });

        // 辅助函数：创建内容页
        const createContentSlide = (title, contentItems) => {
            const bullets = contentItems.filter(item =>
                item.trim().startsWith('-') || item.trim().startsWith('*')
            ).map(item => item.trim().replace(/^[-*]\s*/, ''));

            return {
                type: 'content',
                title: title.replace(/^#+\s*/, '').trim(),
                content: [{
                    type: 'bullet',
                    points: bullets.length > 0 ? bullets : contentItems.filter(item => item.trim())
                }]
            };
        };

        // 辅助函数：检测标题级别
        const getHeaderLevel = (line) => {
            const match = line.match(/^(#{1,6})\s/);
            return match ? match[1].length : 0;
        };

        // 第一页通常是标题页
        const firstLine = lines[0] || '';
        if (firstLine.startsWith('#')) {
            slides.push(createTitleSlide(
                firstLine.replace(/^#\s*/, '').trim(),
                lines[1] && !lines[1].startsWith('#') ? lines[1].trim() : ''
            ));
        } else {
            slides.push(createTitleSlide());
        }

        // 处理后续内容
        for (let i = slides.length; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            const level = getHeaderLevel(line);

            if (level === 1) {
                // 一级标题 = 新幻灯片
                if (currentSlide) {
                    slides.push(currentSlide);
                }
                currentSlide = createContentSlide(line, []);
                currentContent = [];
            } else if (level >= 2) {
                // 二级及以上标题 = 小节标题
                if (currentSlide) {
                    slides.push(currentSlide);
                }
                currentSlide = {
                    type: 'section-divider',
                    title: line.replace(/^#+\s*/, '').trim(),
                    sectionNumber: String(slides.length).padStart(2, '0')
                };
                currentContent = [];
            } else if (line.startsWith('-') || line.startsWith('*')) {
                // 列表项
                if (currentSlide && currentSlide.type === 'content') {
                    currentSlide.content[0].points.push(line.replace(/^[-*]\s*/, '').trim());
                } else if (currentSlide && currentSlide.type === 'section-divider') {
                    slides.push(currentSlide);
                    currentSlide = createContentSlide('内容', [line]);
                } else {
                    currentSlide = createContentSlide('内容', [line]);
                }
            }
        }

        // 添加最后一个slide
        if (currentSlide) {
            slides.push(currentSlide);
        }

        // 如果解析失败，至少返回标题页
        if (slides.length === 0) {
            slides.push(createTitleSlide());
        }

        return slides;
    }

    /**
     * 验证slide结构是否有效
     * @param {Object} slide - slide对象
     * @returns {boolean} 是否有效
     */
    static validateSlideStructure(slide) {
        if (!slide || typeof slide !== 'object') {
            return false;
        }

        // 必需字段：type
        if (!slide.type) {
            console.warn('Slide缺少type字段');
            return false;
        }

        // 验证type值
        const validTypes = ['title', 'content', 'two-column', 'section-divider',
                           'image-left', 'image-right', 'chart'];
        if (!validTypes.includes(slide.type)) {
            console.warn(`无效的slide type: ${slide.type}`);
            return false;
        }

        // title类型必须有title字段
        if (slide.type === 'title' && !slide.title) {
            console.warn('title类型slide缺少title字段');
            return false;
        }

        // content类型必须有title和content字段
        if (slide.type === 'content') {
            if (!slide.title) {
                console.warn('content类型slide缺少title字段');
                return false;
            }
            if (!slide.content || !Array.isArray(slide.content)) {
                console.warn('content类型slide缺少content字段');
                return false;
            }
        }

        return true;
    }
}

// 导出工具类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTUtils;
}
