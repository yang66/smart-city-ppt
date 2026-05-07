# PptxGenJS 手动安装说明

## 问题
如果 CDN 无法访问，PptxGenJS 库将无法加载，导致 PPT 生成功能无法使用。

## 解决方案

### 方案 1：手动下载（推荐）

1. **从可访问的网站下载：**
   访问以下任一链接下载 `pptxgen.bundle.js` 文件：
   - https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js
   - https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js

2. **保存到本地：**
   将下载的文件保存到：`D:\SmartCityPPT\frontend\libs\pptxgen.bundle.js`

3. **完成！**
   刷新浏览器页面，系统会自动使用本地文件。

### 方案 2：使用 npm 安装（如果有 node.js）

```bash
cd frontend
npm install pptxgenjs
```

然后从 `node_modules/pptxgenjs/dist/` 复制 `pptxgen.bundle.js` 到 `libs/` 目录。

### 方案 3：从 GitHub 下载

1. 访问 PptxGenJS 的 GitHub 发布页：
   https://github.com/gitbrent/PptxGenJS/releases

2. 下载 v3.12.0 的 dist 文件

3. 解压并将 `pptxgen.bundle.js` 复制到 `frontend/libs/` 目录

## 验证安装

访问以下页面验证安装：
- http://localhost:4000/test-pptxgenjs.html
- http://localhost:4000/debug-scripts.html

## 当前状态

系统会按以下顺序尝试加载 PptxGenJS：
1. unpkg.com CDN
2. jsdelivr.net CDN
3. 本地文件 `/libs/pptxgen.bundle.js`

## 文件大小
- pptxgen.bundle.js: 约 300-400 KB

如果文件小于这个大小，可能下载不完整。
