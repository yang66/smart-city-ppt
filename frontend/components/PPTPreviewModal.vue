/**
 * PPT预览弹窗组件
 * 用于预览生成的PPT幻灯片
 */

const PPTPreviewModal = {
    name: 'PPTPreviewModal',
    template: `
        <div v-if="show" class="ppt-preview-modal" @click.self="handleClose">
            <div class="modal-overlay" @click="handleClose"></div>

            <div class="modal-container">
                <div class="modal-header">
                    <h3>
                        <i class="fas fa-eye"></i>
                        PPT预览
                    </h3>
                    <div class="header-actions">
                        <button @click="toggleFullscreen" class="btn-icon" title="全屏">
                            <i class="fas" :class="isFullscreen ? 'fa-compress' : 'fa-expand'"></i>
                        </button>
                        <button @click="handleClose" class="btn-icon" title="关闭">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <div class="modal-body" :class="{ fullscreen: isFullscreen }">
                    <!-- 工具栏 -->
                    <div class="preview-toolbar">
                        <div class="toolbar-left">
                            <button @click="downloadPreview" class="btn-download">
                                <i class="fas fa-download"></i>
                                下载预览版
                            </button>
                            <button
                                v-if="allowFinal"
                                @click="generateFinal"
                                class="btn-generate"
                                :disabled="generating"
                            >
                                <i class="fas fa-magic" :class="{ 'fa-spin': generating }"></i>
                                {{ generating ? '生成中...' : '生成最终版' }}
                            </button>
                        </div>
                        <div class="toolbar-right">
                            <span class="slide-counter">
                                {{ currentSlide + 1 }} / {{ slides.length }}
                            </span>
                        </div>
                    </div>

                    <!-- 预览内容 -->
                    <div class="preview-content">
                        <!-- 幻灯片缩略图列表 -->
                        <div class="slides-thumbnails" :class="{ hidden: !showThumbnails }">
                            <div
                                v-for="(slide, index) in slides"
                                :key="index"
                                class="thumbnail-item"
                                :class="{ active: currentSlide === index }"
                                @click="currentSlide = index"
                            >
                                <img
                                    v-if="slide.preview"
                                    :src="slide.preview"
                                    :alt="'幻灯片 ' + (index + 1)"
                                    class="thumbnail-image"
                                >
                                <div v-else class="thumbnail-placeholder">
                                    <span>{{ index + 1 }}</span>
                                </div>
                                <span class="thumbnail-number">{{ index + 1 }}</span>
                            </div>
                        </div>

                        <!-- 当前幻灯片预览 -->
                        <div class="slide-preview">
                            <img
                                v-if="currentSlideData && currentSlideData.preview"
                                :src="currentSlideData.preview"
                                :alt="'幻灯片 ' + (currentSlide + 1)"
                                class="preview-image"
                            >
                            <div v-else class="preview-placeholder">
                                <i class="fas fa-file-powerpoint"></i>
                                <p>幻灯片 {{ currentSlide + 1 }}</p>
                            </div>

                            <!-- 幻灯片信息 -->
                            <div v-if="currentSlideData" class="slide-info">
                                <h4>{{ currentSlideData.title || '幻灯片 ' + (currentSlide + 1) }}</h4>
                                <p v-if="currentSlideData.subtitle">{{ currentSlideData.subtitle }}</p>
                            </div>
                        </div>
                    </div>

                    <!-- 导航控制 -->
                    <div class="preview-navigation">
                        <button
                            @click="previousSlide"
                            class="nav-button"
                            :disabled="currentSlide === 0"
                        >
                            <i class="fas fa-chevron-left"></i>
                            上一张
                        </button>

                        <div class="nav-dots">
                            <span
                                v-for="(slide, index) in slides"
                                :key="index"
                                class="nav-dot"
                                :class="{ active: currentSlide === index }"
                                @click="currentSlide = index"
                            ></span>
                        </div>

                        <button
                            @click="nextSlide"
                            class="nav-button"
                            :disabled="currentSlide === slides.length - 1"
                        >
                            下一张
                            <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
    props: {
        show: {
            type: Boolean,
            default: false
        },
        slides: {
            type: Array,
            default: () => []
        },
        content: {
            type: Object,
            default: null
        },
        styleConfig: {
            type: Object,
            default: null
        },
        pptManager: {
            type: Object,
            default: null
        },
        allowFinal: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            currentSlide: 0,
            showThumbnails: true,
            isFullscreen: false,
            generating: false
        };
    },
    computed: {
        currentSlideData() {
            return this.slides[this.currentSlide] || null;
        }
    },
    methods: {
        handleClose() {
            if (this.generating) return;
            this.$emit('close');
        },

        previousSlide() {
            if (this.currentSlide > 0) {
                this.currentSlide--;
            }
        },

        nextSlide() {
            if (this.currentSlide < this.slides.length - 1) {
                this.currentSlide++;
            }
        },

        async downloadPreview() {
            if (!this.content || !this.pptManager) {
                alert('无法下载：缺少必要的数据');
                return;
            }

            try {
                // 生成预览版PPT
                const result = await this.pptManager.generatePPT({
                    mode: 'preview',
                    template: this.styleConfig?.id || 'template-tech-blue',
                    content: this.content
                });

                if (result.success) {
                    // 下载文件
                    const url = result.downloadUrl;
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = result.filename;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                }
            } catch (error) {
                alert('下载失败: ' + error.message);
            }
        },

        async generateFinal() {
            if (!this.content || !this.pptManager) {
                alert('无法生成：缺少必要的数据');
                return;
            }

            this.generating = true;

            try {
                // 生成最终版PPT
                const result = await this.pptManager.generatePPT({
                    mode: 'final',
                    template: this.styleConfig?.id || 'template-tech-blue',
                    content: this.content
                });

                if (result.success) {
                    // 触发下载事件
                    this.$emit('final-generated', result);

                    // 通知用户
                    alert('最终版PPT生成成功！即将开始下载...');

                    // 下载文件
                    if (result.downloadUrl) {
                        window.location.href = result.downloadUrl;
                    }
                }
            } catch (error) {
                alert('生成失败: ' + error.message);
            } finally {
                this.generating = false;
            }
        },

        toggleFullscreen() {
            this.isFullscreen = !this.isFullscreen;
        }
    },
    watch: {
        show(newVal) {
            if (newVal) {
                // 打开时重置到第一张
                this.currentSlide = 0;
                // 禁止body滚动
                document.body.style.overflow = 'hidden';
            } else {
                // 恢复body滚动
                document.body.style.overflow = '';
            }
        }
    },
    mounted() {
        // 键盘事件监听
        this.handleKeydown = (e) => {
            if (!this.show) return;

            switch(e.key) {
                case 'ArrowLeft':
                    this.previousSlide();
                    break;
                case 'ArrowRight':
                    this.nextSlide();
                    break;
                case 'Escape':
                    this.handleClose();
                    break;
                case 'f':
                case 'F':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.toggleFullscreen();
                    }
                    break;
            }
        };

        document.addEventListener('keydown', this.handleKeydown);
    },
    beforeUnmount() {
        document.removeEventListener('keydown', this.handleKeydown);
        document.body.style.overflow = '';
    }
};

// 导出组件
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTPreviewModal;
}
