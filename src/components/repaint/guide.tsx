export function RepaintGuide() {
  return (
    <>
      <section className="mt-8" aria-labelledby="repaint-pipeline">
        <h2 id="repaint-pipeline" className="text-lg font-semibold">卡片没动，为什么还要画？</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          重排（Layout）计算元素有多大、放在哪里。绘制（Paint）记录背景、文字、阴影等应该怎么画，再由光栅化（Raster）把绘制指令转成像素。外观变了，需要重新生成绘制指令，就是重绘（Repaint）。
        </p>
        <div className="my-4 flex flex-wrap items-center gap-2 text-sm" aria-label="典型渲染流程">
          <span>样式计算</span> → <span>布局</span> →
          <strong className="rounded-md border border-teal-300 bg-teal-50 px-3 py-1.5 text-teal-950">Paint · 绘制</strong>
          → <span>光栅化</span> → <span>合成</span>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          改变卡片宽度可能让整行商品重新排列，之后还要绘制受影响的区域。阴影不占布局空间，改变它的颜色通常能跳过布局，但阴影覆盖的像素仍然要更新。卡片越多，重复处理这些区域的开销就可能越大。
        </p>
      </section>

      <section className="mt-8" aria-labelledby="repaint-code">
        <h2 id="repaint-code" className="text-lg font-semibold">改变阴影，还是改变阴影的可见度？</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <article className="min-w-0 rounded-xl border p-4">
            <h3 className="font-medium">未优化版 · 每帧改变阴影颜色</h3>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-3 text-xs leading-6"><code>{`.card {
  animation: shadow 1s ease-in-out 5;
}

@keyframes shadow {
  0%, 100% {
    box-shadow: 0 8px 20px rgb(0 0 0 / 0);
  }
  50% {
    box-shadow: 0 8px 20px rgb(0 0 0 / 0.25);
  }
}`}</code></pre>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              改变的是 <code>box-shadow</code> 颜色的透明度。即使偏移和模糊半径不变，浏览器也可能在动画中反复记录阴影的绘制指令并更新像素。
            </p>
          </article>
          <article className="min-w-0 rounded-xl border p-4">
            <h3 className="font-medium">优化版 · 只改变伪元素的透明度</h3>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-3 text-xs leading-6"><code>{`.card { position: relative; }
.card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: 0 8px 20px rgb(0 0 0 / 0.25);
  opacity: 0;
  animation: fadeShadow 1s ease-in-out 5;
}
@keyframes fadeShadow {
  0%, 100% { opacity: 0; }
  50% { opacity: 1; }
}`}</code></pre>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              阴影本身固定，伪元素的 <code>opacity</code> 从 0 变到 1，对应阴影从完全透明到 0.25。若浏览器能独立合成它，就可以复用已绘制的像素，只调整混合比例，商品和文字不会跟着变淡。
            </p>
          </article>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="inspect-repaint">
        <h2 id="inspect-repaint" className="text-lg font-semibold">在 Chrome 中验证</h2>
        <h3 className="mt-4 font-medium">先看哪里在重绘</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>打开 DevTools，点击右上角 ⋮ → More tools → Rendering。也可以按 ⌘ + Shift + P（Windows / Linux 用 Ctrl + Shift + P），搜索并执行 Show Rendering。</li>
          <li>勾选 Paint flashing。选择 12 张卡片，运行未优化版。留意阴影周围是否持续闪绿，而不是只看点击时按钮和状态文字的闪烁。</li>
          <li>等动画结束，保持视口、滚动位置和卡片数量不变，运行优化版。比较中间几秒绿色区域的范围和出现频率。绿色表示区域发生了重绘，不代表耗时长短。</li>
        </ol>
        <h3 className="mt-5 font-medium">再看每帧做了哪些工作</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>关闭 Paint flashing，在 Performance 面板开始录制，点击「运行未优化版」，等 5 秒动画完成后停止录制。保存这份记录，再用相同的 CPU 设置和可见卡片数量单独录制优化版。</li>
          <li>在 Animations 轨道找到动画。两份记录都选取动画开始后第 1 秒到第 4 秒，避开首次绘制、图层准备和结束时的界面更新。</li>
          <li>展开 Main，比较 Pre-Paint（绘制前准备）和 Paint 是否反复出现。选中 Paint 查看详情，也可以在 Bottom-up 里按事件名称过滤，比较所选区间的耗时。检查是否有频繁的 Layout 干扰对比。</li>
          <li>展开 Thread Pool，查看 Raster 任务是否持续发生。再看合成相关事件（如 Composite Layers，若有）和 Animations 轨道。若动画带红色三角，点选后在 Summary 中查看未能合成的原因。</li>
        </ol>
        <p className="mt-3 rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm leading-6 text-teal-950">
          如果阴影持续变化，但优化版中段的 Paint 和 Raster 活动更少，就有迹象表明浏览器复用了绘制结果。两版都可能有首次绘制，优化版也可能再次重绘。不同设备和 Chrome 版本的事件名称、图层策略可能不同，以实际录制为准。
        </p>
        <p className="mt-3 flex flex-wrap gap-4 text-sm text-teal-800 underline underline-offset-4">
          <a href="https://developer.chrome.com/docs/devtools/rendering/performance">Chrome 重绘区域说明</a>
          <a href="https://developer.chrome.com/docs/devtools/performance/reference">Performance 轨道参考</a>
        </p>
      </section>

      <section className="mt-8" aria-labelledby="repaint-cost">
        <h2 id="repaint-cost" className="text-lg font-semibold">哪些变化值得重点排查？</h2>
        <dl className="mt-3 divide-y border-y text-sm leading-6">
          {[
            ['color、background-color、border-color', '文字、背景或边框变色时，即使布局不变，受影响的区域也可能需要重绘。'],
            ['box-shadow、text-shadow', '模糊需要处理周围的像素。较大的模糊半径和多层阴影可能扩大绘制范围，增加光栅化工作。'],
            ['background-image、background-position', '改变大面积渐变的色标或背景位置可能需要更新很多像素。渐变越复杂、覆盖面积越大，反复生成像素的成本可能越高。'],
          ].map(([properties, description]) => (
            <div key={properties} className="grid gap-1 py-3 sm:grid-cols-[18rem_1fr]">
              <dt className="font-mono">{properties}</dt>
              <dd className="text-muted-foreground">{description}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-5 font-medium">什么时候适合用伪元素？</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          商品悬停阴影、弹窗遮罩等只需淡入淡出的效果适合这种做法。如果阴影的形状、偏移或模糊半径也要变化，单个静态阴影就不能等价替代。
          额外的合成图层可能占用更多纹理内存，还会增加合成开销。不要给整页卡片默认添加 <code>will-change</code>，先录制，再决定是否值得优化。
        </p>
      </section>
    </>
  )
}
