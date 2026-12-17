# Web 基础学习实验室

基于 TanStack Start、TanStack Router、React、TypeScript、Vite 和 shadcn/ui 的学习项目。应用默认使用服务端渲染（SSR）。

## 本地启动

需要 Node.js 22.12 或更高版本，以及 pnpm 12.18.0。

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。用 `pnpm run typecheck` 检查类型，用 `pnpm run build` 构建生产产物。

## 记录加载基线

1. 运行 `pnpm run build` 和 `pnpm run preview`，打开终端显示的预览地址。
2. 在 Chrome DevTools 的 Network 面板中启用 **Disable cache**，直接刷新 `/lab`，记录文档请求的 TTFB、JS/CSS 请求数和传输体积。
3. 从首页打开「性能优化」下的「加载测量」，清空请求列表后点击「加载基线」，观察站内导航请求了哪些资源。点击「增加计数」，确认页面可交互。

后续可从 `src/routes/lab.tsx` 扩展实验，在相同设备和网络条件下对比代码分割、路由预加载和资源缓存的效果。

## 布局偏移案例（Layout Shifts）

打开 `/layout-shifts`，依次运行原始版和优化版。两次都在 1.2 秒后插入同一条公告。原始版在公告出现时撑开布局，优化版给骨架占位和真实公告使用同一个固定高度的容器。页面记录下方卡片的实际垂直位移，单位为 CSS 像素。

在 Chrome DevTools 的 **Performance** 面板分别录制两次实验，保持视口大小一致，并让卡片在公告出现前后都处于可见范围内。检查 **Layout shifts** 轨道上的紫色菱形，可查看单次偏移的分数和受影响的节点。实验延迟超过近期用户输入的 500 毫秒排除窗口。CLS 以连续偏移分组后的最高分计算。 [Chrome DevTools 性能参考](https://developer.chrome.com/docs/devtools/performance/reference#layout-shifts) · [CLS 优化指南](https://web.dev/articles/optimize-cls)

案例源码位于 `src/routes/layout-shifts.tsx`。

## 脚本阻塞 HTML 解析案例

在本机运行 `pnpm run dev`，或先构建再运行 `pnpm run preview`，然后打开 `/script-parsing`。Vite 会同时启动一个独立的 HTTP 脚本服务，使用 `127.0.0.1` 的随机端口。两个版本加载相同的模拟脚本，所有实验响应禁用缓存，Runtime 延迟 700 ms，插件延迟 1400 ms。

1. 依次运行原始版（普通经典脚本）和优化版（Runtime 用 `defer`，独立插件用 `async`）。观察预览框里正文出现的时机，并比较表格中 HTML 尾部标记、脚本执行、`DOMContentLoaded` 和 `load` 的时间。
2. 用页面下方的链接分别打开两份实验文档。在 Chrome DevTools 的 **Performance** 面板录制刷新，比较主线程的 **Parse HTML** 与脚本执行。在 **Network** 中核对脚本请求使用的独立端口。预加载扫描器可能提前发现后续脚本，因此网络请求并行时，主解析器仍可能在等待脚本执行。
3. 对比优化版的正文、`DOMContentLoaded` 和 `load`。`defer` 在解析结束后执行并让 `DOMContentLoaded` 等待。`async` 允许下载与解析并行，下载结束时仍可能因为执行任务打断解析。 [HTML script 元素](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script) · [第三方 JavaScript 加载指南](https://web.dev/articles/efficiently-load-third-party-javascript)

实验页面位于 `src/routes/script-parsing.tsx`，原始 HTML 位于 `lab/script-parsing.ts`，共用的脚本服务位于 `lab/script-server.ts`。

## preconnect 案例

打开 `/preconnect`，在 Chrome DevTools 的 **Network** 面板中用 `plugin.js` 过滤请求。保持相同的网络设置并依次运行无提示和有提示两版。每次运行使用脚本服务的独立临时端口，避免前一次实验的连接被复用。两版都在 HTML 首段发出约 900 ms 后发送相同的异步脚本标签。有提示的版本会在首段加入 `<link rel="preconnect">`。

点开各自的脚本请求，比较 **Timing → Initial connection** 和 **Waiting for server response**。复用已预热的连接时，脚本请求通常没有 Initial connection 阶段，服务端的响应延迟仍约为 1400 ms。页面同时显示 Resource Timing 和服务端的 `socket-age`，后者是该请求所用的 TCP 连接从建立到收到请求的时间。

实验使用环回 IP 和 HTTP，TCP 握手在本机可能短到在瀑布图上难以分辨。`socket-age` 能辅助确认连接是否真的提前建立。对使用域名和 HTTPS 的关键独立源，还可以提前进行 DNS 查询和 TLS 握手。 [Chrome Network Timing](https://developer.chrome.com/docs/devtools/network/reference#timing-explanation) · [preconnect 指南](https://web.dev/learn/performance/resource-hints/)

## preload 与 preconnect 对比

打开 `/preload` 并依次运行两版。两份实验文档使用与脚本阻塞案例相同的独立脚本服务、完全相同的 `plugin.js` URL 和相同的 1400 ms 脚本响应延迟。浏览器可以在各次运行间复用连接，实验对比的是脚本 HTTP 请求的发起时间。响应使用 `Cache-Control: no-store`。

在 Chrome DevTools 的 **Network** 面板分别录制两版，以各自的 HTML 请求为起点读取 **Waterfall**。`preconnect` 版先提示浏览器连接独立源，约 900 ms 后第二段 HTML 到达，脚本请求才发起。`preload` 版在首段 HTML 用 `<link rel="preload" as="script">` 提前发起下载，晚到的 `<script>` 使用同一份资源。也可以查看脚本的 **Initiator**，并用页面的时间轴和计时表核对请求、标签和执行时刻。 [MDN preload](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload) · [Chrome Network 参考](https://developer.chrome.com/docs/devtools/network/reference)

## 数据网址（Data URL）案例

打开 `/data-url`，从「性能优化 → 资源加载」也能进入。点击「加载两张图片」，在 Chrome DevTools 的 **Network** 面板比较同一个 PNG 的 `data:` 记录和 HTTP 请求。保持实验页面打开，切换 **Offline** 后再运行一次，观察两种加载方式各自的结果。页面还提供可编辑的文本示例，能查看百分号编码后的 URL 和 `fetch()` 读出的内容。

## React Fiber 架构案例

打开「React → 渲染原理 → Fiber 架构」（`/fiber`）。将按键时刻从 25 ms 拖到 85 ms，对比列表计算期间和提交期间的输入等待时间。时间轴为教学模拟，不是浏览器实测。页面还通过组件树和 `useDeferredValue` 示例讲解 React 如何暂停渲染、优先处理输入。

## 项目入口

- `src/routes/` 存放文件路由和共享布局。TanStack Start 会更新 `src/routeTree.gen.ts`。
- `src/lib/catalog.ts` 定义首页、下拉菜单和目录页共用的大目录、子目录与案例入口。
- `src/components/ui/` 存放 shadcn/ui 组件源码。用 `pnpm exec shadcn add <组件名>` 添加组件。
- `src/styles.css` 定义 Tailwind CSS 和 shadcn/ui 主题。
