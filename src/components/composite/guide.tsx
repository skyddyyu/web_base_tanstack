const paths = [
  { example: '改变 left', stages: ['Style', 'Layout', 'Paint', 'Composite'], note: '重新计算定位，可能还要重绘。' },
  { example: '改变背景色', stages: ['Style', 'Paint', 'Composite'], note: '几何尺寸不变，通常可跳过布局。' },
  { example: '平移已有图层', stages: ['Style', 'Composite'], note: '像素可复用时，能跳过布局和绘制。' },
]

export function CompositeGuide() {
  return (
    <>
      <section className="mt-8" aria-labelledby="composite-pipeline">
        <h2 id="composite-pipeline" className="text-lg font-semibold">卡片已经画好了，能不能直接移动？</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          可以把合成图层想成一张能单独移动的透明胶片。浏览器可以把一部分页面内容画好，保留光栅化后的像素。合成（Composite）就是根据位置、遮挡顺序、裁剪范围和透明度，把各层组合成一帧画面。一个图层可能包含多个元素，并非每个 DOM 节点都有独立图层。
        </p>
        <div className="mt-4 divide-y border-y text-sm">
          {paths.map(({ example, stages, note }) => (
            <div key={example} className="grid items-center gap-2 py-3 lg:grid-cols-[9rem_1fr_17rem]">
              <h3 className="font-medium">{example}</h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {stages.map((stage, index) => (
                  <span key={stage} className="inline-flex items-center gap-1.5">
                    {index > 0 && <span className="text-muted-foreground">→</span>}
                    {stage === 'Composite'
                      ? <strong className="rounded-md border border-teal-300 bg-teal-50 px-2 py-1 text-teal-950">{stage}</strong>
                      : stage}
                  </span>
                ))}
              </div>
              <p className="leading-6 text-muted-foreground">{note}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          这是省略光栅化等细节的典型路径。主线程负责执行 JavaScript、计算样式和布局、记录绘制指令。合成线程组织图层并调度帧的生成。对于可以在合成线程运行的 CSS 动画，主线程提交初始状态后，不一定需要每帧重新计算样式。
        </p>
      </section>

      <section className="mt-8" aria-labelledby="composite-code">
        <h2 id="composite-code" className="text-lg font-semibold">同一段距离，两种移动方式</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          两版卡片都使用绝对定位。轨道是尺寸查询容器，<code>100cqw</code> 表示轨道宽度，减去卡片宽度就是单程距离。不能直接把两边的终点都写成 100%：<code>left</code> 的百分比相对包含块，<code>translateX()</code> 的百分比通常相对卡片自身。
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-3 text-xs leading-6"><code>{`.track { position: relative; container-type: inline-size; height: 48px; }
.card {
  position: absolute;
  top: 0;
  left: 0;
  width: 112px;
  height: 48px;
  --distance: max(0px, 100cqw - 112px);
}`}</code></pre>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <article className="min-w-0 rounded-xl border p-4">
            <h3 className="font-medium">未优化版 · 改变定位偏移</h3>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-3 text-xs leading-6"><code>{`.position .card {
  animation: slideLeft 1.25s ease-in-out 4 alternate;
}
@keyframes slideLeft {
  from { left: 0; }
  to { left: var(--distance); }
}`}</code></pre>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              <code>left</code> 和 <code>top</code> 参与定位计算。这里卡片已脱离正常文档流，不会挤开相邻商品，但主线程仍可能在每帧更新卡片的布局位置。
            </p>
          </article>
          <article className="min-w-0 rounded-xl border p-4">
            <h3 className="font-medium">优化版 · 平移绘制结果</h3>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-3 text-xs leading-6"><code>{`.translate .card {
  animation: slideTransform 1.25s ease-in-out 4 alternate;
}
@keyframes slideTransform {
  from { transform: translateX(0); }
  to { transform: translateX(var(--distance)); }
}`}</code></pre>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              <code>left</code> 仍为 0。<code>transform</code> 在布局完成后改变显示位置，<code>opacity</code> 改变混合比例。如果能复用图层像素，就有机会只做合成。首次绘制、内容变化或图层策略调整仍可能带来绘制开销。
            </p>
          </article>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="inspect-composite">
        <h2 id="inspect-composite" className="text-lg font-semibold">在 Chrome 中验证</h2>
        <h3 className="mt-4 font-medium">Performance：主线程做了多少工作？</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>选 10 个元素，在 DevTools → Performance 开始录制，运行未优化版，等 5 秒动画结束后停止并保存记录。保持视口、滚动位置、数量和 CPU 设置相同，单独录制优化版。</li>
          <li>找到 Animations 轨道，两次都选取动画开始后第 1 到第 4 秒，排除启动和结束。展开 Main，对比 Layout 和 Paint 的出现频率与持续时间，也可在 Bottom-up 中按事件名筛选。</li>
          <li>在 Animations 轨道点选动画。若有红色三角，查看 Summary 中未能合成的原因。再展开 Frames，悬停查看帧耗时，留意标为 Dropped frame 的帧。</li>
        </ol>
        <p className="mt-3 rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm leading-6 text-teal-950">
          如果两版都能赶上屏幕刷新，肉眼就可能看不出差异。即使都没掉帧，反复执行 Layout 和 Paint 也会占用主线程处理输入和其他脚本的时间。比较相同时段的记录，不要仅凭流畅度判断。
        </p>
        <h3 className="mt-5 font-medium">Rendering 和 Layers：哪些内容重新画了？</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>打开 DevTools 右上角 ⋮ → More tools → Rendering，勾选 Paint flashing。分别运行两版，观察卡片移动途中是否反复闪绿。没有闪绿不代表没有布局，仍要结合 Main 判断。</li>
          <li>关闭 Paint flashing，勾选 Layer borders，重新运行两版。观察哪些图层边界跟着商品一起移动，注意区分图层边界和内部的分块线。</li>
          <li>从 More tools 打开 Layers。在动画运行时选中对应图层，查看 Details 中的 Compositing Reasons 和 Memory estimate（若有）。停止后再观察，浏览器可能回收临时图层。</li>
        </ol>
        <p className="mt-3 flex flex-wrap gap-4 text-sm text-teal-800 underline underline-offset-4">
          <a href="https://developer.chrome.com/docs/devtools/performance/reference">Performance 轨道参考</a>
          <a href="https://developer.chrome.com/docs/devtools/rendering/performance">Rendering 可视化选项</a>
          <a href="https://developer.chrome.com/docs/devtools/layers">Layers 面板说明</a>
        </p>
      </section>

      <section className="mt-8" aria-labelledby="composite-limits">
        <h2 id="composite-limits" className="text-lg font-semibold">什么时候不能只靠合成？</h2>
        <dl className="mt-3 divide-y border-y text-sm leading-6">
          <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">需要改变实际占位</dt>
            <dd className="text-muted-foreground">
              文档流中的元素平移后仍保留原来的空间。轮播切换适合平移，但展开商品详情要推开下方内容，或侧栏展开要让正文重新换行，都需要真正改变布局。
            </dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">浮层与层叠顺序</dt>
            <dd className="text-muted-foreground">
              非 none 的 <code>transform</code> 会创建层叠上下文，还会成为绝对定位和固定定位后代的包含块。轮播里的 fixed 弹窗可能随卡片移动。层叠上下文决定绘制顺序，并不保证有独立的合成图层。
            </dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">按需使用 will-change</dt>
            <dd className="text-muted-foreground">
              先确认动画启动时存在性能问题。确有必要时，在预计要滑动前短暂给目标设置 <code>will-change: transform</code>，给浏览器准备时间，结束或取消后移除。它是提示，不是强制分层指令。
            </dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">GPU 加速不一定更快</dt>
            <dd className="text-muted-foreground">
              大量高分辨率图层需要更多纹理内存，还会增加像素上传和合成开销。不要给所有商品都加 <code>translateZ(0)</code>。可切换到 50 个元素，比较图层内存与帧耗时，再判断是否值得。
            </dd>
          </div>
        </dl>
      </section>
    </>
  )
}
