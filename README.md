# 页面加载实验室

基于 TanStack Start、TanStack Router、React、TypeScript、Vite 和 shadcn/ui 的学习项目。应用默认使用服务端渲染（SSR）。

## 本地启动

需要 Node.js 22.12 或更高版本。

```bash
npm ci
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。用 `npm run typecheck` 检查类型，用 `npm run build` 构建生产产物。

## 记录加载基线

1. 运行 `npm run build` 和 `npm run preview`，打开终端显示的预览地址。
2. 在 Chrome DevTools 的 Network 面板中启用 **Disable cache**，直接刷新 `/lab`，记录文档请求的 TTFB、JS/CSS 请求数和传输体积。
3. 返回首页并清空请求列表，再点击「打开加载基线」，观察站内导航请求了哪些资源。点击「增加计数」，确认页面可交互。

后续可从 `src/routes/lab.tsx` 扩展实验，在相同设备和网络条件下对比代码分割、路由预加载和资源缓存的效果。

## 布局偏移案例（Layout Shifts）

打开 `/layout-shifts`，依次运行原始版和优化版。两次都在 1.2 秒后插入同一条公告。原始版在公告出现时撑开布局，优化版给骨架占位和真实公告使用同一个固定高度的容器。页面记录下方卡片的实际垂直位移，单位为 CSS 像素。

在 Chrome DevTools 的 **Performance** 面板分别录制两次实验，保持视口大小一致，并让卡片在公告出现前后都处于可见范围内。检查 **Layout shifts** 轨道上的紫色菱形，可查看单次偏移的分数和受影响的节点。实验延迟超过近期用户输入的 500 毫秒排除窗口。CLS 以连续偏移分组后的最高分计算。 [Chrome DevTools 性能参考](https://developer.chrome.com/docs/devtools/performance/reference#layout-shifts) · [CLS 优化指南](https://web.dev/articles/optimize-cls)

案例源码位于 `src/routes/layout-shifts.tsx`。

## 项目入口

- `src/routes/` 存放文件路由和共享布局。TanStack Start 会更新 `src/routeTree.gen.ts`。
- `src/components/ui/` 存放 shadcn/ui 组件源码。用 `npm exec -- shadcn add <组件名>` 添加组件。
- `src/styles.css` 定义 Tailwind CSS 和 shadcn/ui 主题。
