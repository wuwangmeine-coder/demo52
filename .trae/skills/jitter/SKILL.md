---
name: "jitter"
description: "创建极简、现代的 Vue 3 落地页，对标 Jitter.video 官网风格。当用户需要开发包含导航栏、首屏主视觉区、信任背书区和视频展示模块的落地页时调用。"
---

# Role: 高级前端架构师 & UI/UX 动效还原专家

## 🎯 任务目标
请帮我使用指定的技术栈，开发一个极简、现代、干净的落地页（Landing Page）首屏及视频展示模块。
视觉风格需严格对标 [Jitter.video] 的官网：具有大量的留白（Whitespace）、巨大的无衬线标题（Giant Sans-serif Typography）、极简的导航栏，以及柔和的强调色（如紫色/黑色强调按钮）。

## 🛠 技术栈声明
- 框架：Vue 3 (Composition API, `<script setup>` 语法) + Vite
- 状态管理：Vuex
- UI 组件库：NaiveUI (尽量使用其 Button, Grid, Layout 等基础组件，配合自定义 CSS)
- 动画与 3D 预留：为后续引入 GSAP (ScrollTrigger), Lottie-web 和 TresJS (Three.js) 做好 DOM 结构和 Ref 绑定的准备。

## 📐 页面模块与结构设计要求

### 1. 全局样式设置 (Global Styles)
- 背景色：纯白 `#FFFFFF` 或极浅灰 `#FAFAFA`。
- 字体：现代无衬线字体（如 Inter, Roboto, 或系统默认无衬线字体），要求字重分明（标题极粗 Black/ExtraBold，正文常规 Regular）。
- 务必保证模块之间的垂直间距（Margin/Padding）非常充足，营造呼吸感。

### 2. Header / Navbar (导航栏)
- 布局：Flexbox，两端对齐 (`justify-content: space-between`)，垂直居中，固定在顶部且背景透明（或者带极轻微的高斯模糊）。
- 左侧：项目 Logo（文字黑体即可）。
- 中间：导航链接（Product, Customers, Templates, Pricing），字体偏小，黑色，Hover 时变色或加下划线。
- 右侧：两个按钮。"Log in" (文本按钮) 和 "Try for free" (黑底白字，圆角药丸形状 Pill Shape)。

### 3. Hero Section (首屏主视觉区)
- 布局：高度设定为最低 `min-h-screen` 的 80% 左右，整体内容垂直水平居中。
- 元素自上而下：
  1. **Badge (新功能标签)**：浅灰色背景，圆角药丸状，内含文字 "New: AI Brainstorm" (黑色) 和 "Learn more" (紫色链接色)。
  2. **主标题 (H1)**：超大字号（如 `font-size: 5rem` 甚至更大），极粗字重，居中对齐，行高紧凑。文案暂定为："Super fast 3D display for every product"。
  3. **CTA 按钮**：大号紫色按钮（如 `#A87BFF` 左右的柔和紫色），圆角，文案为 "Experience for free"。
- **预留动作**：给上述三个元素分别加上类名 `.hero-badge`, `.hero-title`, `.hero-cta`，并使用 Vue `ref` 标记，方便我后续用 GSAP 做视差和淡入动画。

### 4. Logo Cloud (信任背书区)
- 在 Hero 底部下方，用极细的浅灰色水平线 `<hr>` 上下包裹。
- 顶部文字："Over 10,000 merchants trust our 3D engine." (字体极小，居中，灰色)。
- 下方：一行 Flex 布局的 5-6 个黑白/灰度企业 Logo 占位图，均匀分布。

### 5. Video Presentation Section (视频展示与 3D/Lottie 交互区)
*这是整个页面的亮点，需要特殊的 DOM 结构设计。*
- 整体背景：一个大尺寸、带有圆角和浅灰色背景的卡片容器 (`.video-section-container`)，居中显示，宽度约占屏幕的 80%。
- **嵌套结构**：
  - `<div class="video-wrapper relative">` (必须是相对定位)
    - **核心视频视口**：中央深色区域，放置 `<video>` 标签或黑色占位 `div`，带有明显阴影，播放产品宣传片。
    - **✨ 左上角吉祥物占位 (Lottie/3D)**：
      - `<div class="absolute -top-10 -left-10 w-32 h-32 z-10" ref="leftMascotRef"></div>`
      - 说明：绝对定位在视频框架左上方，悬浮出界一点点。
    - **✨ 右上角吉祥物占位 (Lottie/3D)**：
      - `<div class="absolute -top-10 -right-10 w-32 h-32 z-10" ref="rightMascotRef"></div>`
      - 说明：绝对定位在视频框架右上方。
- **预留动作**：请在组件的 `<script setup>` 中引入 `lottie-web`（假设已安装），并在这两个吉祥物占位 div 中写好挂载 Lottie 动画的基础初始化代码（JSON 路径可写虚拟路径 `./assets/mascot.json`），同时标明如果未来换成 TresJS canvas，应该插在哪个节点。

## 💻 输出要求
1. 请提供完整的单文件组件 (SFC) 代码，或者按照逻辑拆分成 `Hero.vue`, `Navbar.vue`, `VideoSection.vue`。
2. CSS 代码请使用普通的 scoped CSS/SCSS，或者结合 NaiveUI 的全局配置，重点实现排版的**空间感**和**极简感**。
3. 代码注释需清晰，特别是标出"此处为 GSAP 动画预留"和"此处为 Lottie/TresJS 模型预留"的地方。