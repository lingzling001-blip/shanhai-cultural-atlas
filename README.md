# 山海经纬 · 中华民族文化数字博物馆

一个可部署到 GitHub Pages 的沉浸式文化展示原型。

## 当前功能
- Three.js 程序化 3D 中式亭台、山峦、灯笼与粒子场景
- OrbitControls 鼠标拖动旋转、滚轮缩放
- 民族文化专题卡片、分类筛选与详情弹窗
- 地域文化示意坐标交互
- 响应式布局，适配桌面和移动设备

## 本地预览
直接打开 GitHub Pages，或用任意静态 HTTP 服务运行根目录。

## 发布
仓库已包含 GitHub Actions Pages 工作流。首次使用需在仓库 Settings → Pages → Build and deployment 中将 Source 设为 GitHub Actions。

## 重要说明
当前三维场景为 Three.js 程序化几何模型，并非扫描文物或真实建筑复原。图片为远程氛围素材，不应被误认为特定民族服饰、器物或历史场景的准确记录。正式公开前请替换为有授权、标注来源且经相关文化研究者核验的图片与资料。后续可接入经过授权的 GLB/GLTF 文物模型。
