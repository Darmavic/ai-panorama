# AI Panorama Site

独立版交互网页，已从原来的单文件 HTML 拆成分层结构：

- `index.html`：页面结构与脚本加载顺序
- `css/styles.css`：布局、面板、SVG 图谱样式
- `js/data.js`：算法族、节点和连线数据
- `js/app.js`：SVG 渲染、筛选、搜索、缩放和平移交互
- `tools/split-from-single-file.ps1`：从上级目录的 `ai-panorama.html` 重新抽取数据和渲染逻辑

运行：

```powershell
npm run check
npm run dev
```

然后打开：

```text
http://127.0.0.1:5173
```

GitHub Pages 发布后访问地址通常是：

```text
https://darmavic.github.io/ai-panorama/
```
