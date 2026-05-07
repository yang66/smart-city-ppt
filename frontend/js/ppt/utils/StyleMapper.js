/**
 * 样式映射器
 * 用于将PPT样式映射到生成引擎的格式
 */

class StyleMapper {
    /**
     * 将配置样式映射为PptxGenJS格式
     * @param {Object} styleConfig - 样式配置
     * @returns {Object} PptxGenJS样式对象
     */
    static mapToPptxGenJS(styleConfig) {
        const mapped = {
            colors: {},
            fonts: {},
            backgrounds: {}
        };

        // 映射颜色
        if (styleConfig.colors) {
            mapped.colors = {
                primary: this._mapColor(styleConfig.colors.primary),
                secondary: this._mapColor(styleConfig.colors.secondary),
                accent: this._mapColor(styleConfig.colors.accent),
                background: this._mapColor(styleConfig.colors.background),
                text: this._mapColor(styleConfig.colors.text)
            };
        }

        // 映射字体
        if (styleConfig.fonts) {
            mapped.fonts = {
                title: this._mapFont(styleConfig.fonts.title),
                subtitle: this._mapFont(styleConfig.fonts.subtitle),
                body: this._mapFont(styleConfig.fonts.body),
                bullet: this._mapFont(styleConfig.fonts.bullet)
            };
        }

        return mapped;
    }

    /**
     * 将配置样式映射为python-pptx格式（用于后端）
     * @param {Object} styleConfig - 样式配置
     * @returns {Object} python-pptx样式对象
     */
    static mapToPythonPPT(styleConfig) {
        return {
            color_scheme: {
                primary: styleConfig.colors?.primary || '#0070C0',
                secondary: styleConfig.colors?.secondary || '#00B0F0',
                accent: styleConfig.colors?.accent || '#FFC000',
                background: styleConfig.colors?.background || '#FFFFFF'
            },
            font_scheme: {
                title: {
                    name: styleConfig.fonts?.title?.name || 'Microsoft YaHei',
                    size: styleConfig.fonts?.title?.size || 32,
                    bold: styleConfig.fonts?.title?.bold !== false
                },
                body: {
                    name: styleConfig.fonts?.body?.name || 'Microsoft YaHei',
                    size: styleConfig.fonts?.body?.size || 18,
                    bold: styleConfig.fonts?.body?.bold || false
                }
            }
        };
    }

    /**
     * 映射单个颜色
     * @private
     */
    static _mapColor(color) {
        if (!color) return '000000';
        return color.replace('#', '');
    }

    /**
     * 映射单个字体配置
     * @private
     */
    static _mapFont(font) {
        if (!font) return null;

        return {
            face: font.name || 'Arial',
            size: font.size || 18,
            bold: font.bold || false,
            italic: font.italic || false,
            underline: font.underline || false,
            color: font.color ? font.color.replace('#', '') : '363636'
        };
    }

    /**
     * 映射背景样式
     * @param {Object} background - 背景配置
     * @returns {Object} 映射后的背景对象
     */
    static mapBackground(background) {
        if (!background) {
            return { color: 'FFFFFF' };
        }

        if (background.type === 'gradient') {
            return {
                type: 'gradient',
                direction: this._mapGradientDirection(background.direction),
                stops: background.stops.map(stop => ({
                    position: stop.position / 100,
                    color: stop.color.replace('#', '')
                }))
            };
        }

        if (background.type === 'solid') {
            return {
                color: background.color.replace('#', '')
            };
        }

        if (background.type === 'image') {
            return {
                type: 'image',
                path: background.path
            };
        }

        return { color: 'FFFFFF' };
    }

    /**
     * 映射渐变方向
     * @private
     */
    static _mapGradientDirection(direction) {
        const directions = {
            'topToBottom': 'down',
            'bottomToTop': 'up',
            'leftToRight': 'right',
            'rightToLeft': 'left',
            'topLeftToBottomRight': 'diagonal-down',
            'bottomRightToTopLeft': 'diagonal-up'
        };

        return directions[direction] || 'down';
    }

    /**
     * 从案例分析结果创建样式配置
     * @param {Object} caseAnalysis - 案例分析结果
     * @returns {Object} 样式配置
     */
    static createFromCaseAnalysis(caseAnalysis) {
        const styleConfig = {
            id: `case-style-${Date.now()}`,
            name: caseAnalysis.name || '自定义样式',
            colors: {},
            fonts: {},
            layouts: []
        };

        // 从分析结果中提取颜色
        if (caseAnalysis.colors) {
            styleConfig.colors = {
                primary: caseAnalysis.colors.accent1 || '#0070C0',
                secondary: caseAnalysis.colors.accent2 || '#00B0F0',
                accent: caseAnalysis.colors.accent3 || '#FFC000',
                background: caseAnalysis.colors.background1 || '#FFFFFF',
                text: caseAnalysis.colors.text1 || '#363636',
                titleText: caseAnalysis.colors.text1 || '#FFFFFF',
                subtitleText: caseAnalysis.colors.accent2 || '#00B0F0'
            };
        }

        // 从分析结果中提取字体
        if (caseAnalysis.fonts) {
            styleConfig.fonts = {
                title: {
                    name: caseAnalysis.fonts.major || 'Microsoft YaHei',
                    size: 32,
                    bold: true
                },
                subtitle: {
                    name: caseAnalysis.fonts.minor || 'Microsoft YaHei',
                    size: 24,
                    bold: false
                },
                body: {
                    name: caseAnalysis.fonts.body || 'Microsoft YaHei',
                    size: 18,
                    bold: false
                }
            };
        }

        // 从分析结果中提取版式
        if (caseAnalysis.layouts) {
            styleConfig.layouts = caseAnalysis.layouts.map(layout => ({
                id: layout.id || `layout-${Date.now()}`,
                name: layout.name || '自定义版式',
                description: layout.description || '',
                background: layout.background || { type: 'solid', color: '#FFFFFF' },
                elements: layout.elements || []
            }));
        }

        return styleConfig;
    }

    /**
     * 合并多个样式配置
     * @param {Array<Object>} styles - 样式配置数组
     * @returns {Object} 合并后的样式配置
     */
    static mergeStyles(styles) {
        const merged = {
            colors: {},
            fonts: {},
            layouts: []
        };

        styles.forEach(style => {
            // 合并颜色（后面的覆盖前面的）
            if (style.colors) {
                Object.assign(merged.colors, style.colors);
            }

            // 合并字体
            if (style.fonts) {
                if (!merged.fonts.title && style.fonts.title) {
                    merged.fonts.title = { ...style.fonts.title };
                }
                if (!merged.fonts.subtitle && style.fonts.subtitle) {
                    merged.fonts.subtitle = { ...style.fonts.subtitle };
                }
                if (!merged.fonts.body && style.fonts.body) {
                    merged.fonts.body = { ...style.fonts.body };
                }
            }

            // 合并版式
            if (style.layouts) {
                merged.layouts = [...merged.layouts, ...style.layouts];
            }
        });

        return merged;
    }

    /**
     * 验证样式配置的完整性
     * @param {Object} styleConfig - 样式配置
     * @returns {Object} 验证结果 {valid: boolean, errors: Array}
     */
    static validateStyleConfig(styleConfig) {
        const errors = [];

        // 验证必需字段
        if (!styleConfig.colors) {
            errors.push('缺少颜色配置');
        } else {
            if (!styleConfig.colors.primary) {
                errors.push('缺少主色调');
            }
            if (!styleConfig.colors.background) {
                errors.push('缺少背景色');
            }
        }

        if (!styleConfig.fonts) {
            errors.push('缺少字体配置');
        } else {
            if (!styleConfig.fonts.title) {
                errors.push('缺少标题字体配置');
            }
            if (!styleConfig.fonts.body) {
                errors.push('缺少正文字体配置');
            }
        }

        if (!styleConfig.layouts || styleConfig.layouts.length === 0) {
            errors.push('缺少版式配置');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
}

// 导出样式映射器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StyleMapper;
}
