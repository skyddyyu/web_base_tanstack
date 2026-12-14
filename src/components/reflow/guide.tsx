export function ReflowGuide() {
  return (
    <>
      <section className="mt-8" aria-labelledby="reflow-pipeline">
        <h2 id="reflow-pipeline" className="text-lg font-semibold">为什么读宽度也会触发布局？</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          浏览器通过布局（Layout）计算元素的尺寸和位置。修改宽高、插入节点或更改字体后，浏览器可能需要重新计算，这就是重排（Reflow）。它通常会把多次修改合并到下一次渲染更新，避免为中间状态重复计算。
        </p>
        <div className="my-4 flex flex-wrap items-center gap-2 text-sm" aria-label="典型渲染流程">
          <span>JavaScript</span> → <span>样式计算</span> →
          <strong className="rounded-md border border-teal-300 bg-teal-50 px-3 py-1.5 text-teal-950">Layout · 布局</strong>
          → <span>绘制</span> → <span>合成</span>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          刚写完第一根的宽度，脚本就要读取第二根的 <code>offsetWidth</code>。如果布局已失效，浏览器可能得先暂停脚本、算出最新布局再返回结果。这叫<strong className="text-foreground">强制同步布局（Forced Reflow）</strong>。循环中反复发生这种读写交替，就形成了<strong className="text-foreground">布局抖动（Layout Thrashing）</strong>。
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <article className="min-w-0 rounded-xl border p-4">
            <h3 className="font-medium">未优化版 · 交替读写</h3>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-3 text-xs leading-6"><code>{`for (const bar of bars) {
  bar.style.width = \`\${bar.offsetWidth + 10}px\`
}`}</code></pre>
            <p className="mt-3 text-sm leading-6">读 1 → 写 1 → <strong className="text-amber-800">可能同步布局</strong> → 读 2 → 写 2 → …</p>
          </article>
          <article className="min-w-0 rounded-xl border p-4">
            <h3 className="font-medium">优化版 · 先读后写</h3>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-3 text-xs leading-6"><code>{`const widths = bars.map(bar => bar.offsetWidth)
bars.forEach((bar, i) => {
  bar.style.width = \`\${widths[i] + 10}px\`
})`}</code></pre>
            <p className="mt-3 text-sm leading-6">读 1 → 读 2 → … → 写 1 → 写 2 → … → <strong className="text-teal-800">可合并布局</strong></p>
          </article>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          这些条形彼此独立，加宽第一根不会改变第二根的宽度。因此可以先从同一份布局中读出所有初始值。写入时不再读尺寸，浏览器就不必在循环中为下一次读取反复更新布局。
        </p>
      </section>

      <section className="mt-8" aria-labelledby="inspect-reflow">
        <h2 id="inspect-reflow" className="text-lg font-semibold">在 Chrome Performance 中验证</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>打开 DevTools → Performance，选择 500 个元素。开始录制，运行未优化版，等条形加宽后停止录制。</li>
          <li>在 Timings 轨道找到 <code>reflow:interleaved</code>，放大这段时间。展开 Main 主线程，查看点击事件的脚本内部是否反复出现 Recalculate Style（重新计算样式）和 Layout（布局）。</li>
          <li>选中 Layout 查看调用栈，或从 Insights 中的 Forced reflow 提示定位到读取 <code>offsetWidth</code> 的代码。短任务未必出现提示，可增加元素数量后再观察。</li>
          <li>保持元素数量、视口和 CPU 设置一致，另录一次优化版。在 <code>reflow:batched</code> 区间内比较布局事件，再看区间结束后、绘制前是否还有 Layout。标记前为恢复初始宽度而做的布局不计入对比。</li>
        </ol>
      </section>

      <section className="mt-8" aria-labelledby="reflow-apis">
        <h2 id="reflow-apis" className="text-lg font-semibold">哪些读取需要最新布局？</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          布局仍然有效时，浏览器通常可以复用已有结果。下面的读取并非每次都触发重排，关键在于此前的修改是否让所需的几何信息失效。
        </p>
        <dl className="mt-3 divide-y border-y text-sm leading-6">
          {[
            ['offsetWidth / offsetHeight', '读取含内边距和边框的布局尺寸，例如修改卡片宽度后立即读取高度。'],
            ['clientWidth / clientHeight', '读取内侧可用尺寸，例如改变容器内边距后测量内容区域。'],
            ['scrollWidth / scrollHeight', '读取滚动内容尺寸，例如追加列表项后立即计算滚动范围。'],
            ['getBoundingClientRect()', '读取相对视口的位置和尺寸，例如插入公告后立即定位浮层。'],
          ].map(([api, description]) => (
            <div key={api} className="grid gap-1 py-3 sm:grid-cols-[16rem_1fr]">
              <dt className="font-mono">{api}</dt>
              <dd className="text-muted-foreground">{description}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-5 font-medium">业务里什么时候能分批？</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          商品卡片等高优先用 CSS Grid。必须用脚本时，先读完所有卡片的自然高度，再统一写入最大值。轮播图也可以先测量各项宽度，再批量设置位置。
          如果下一次读取需要上一次写入后的结果，就不能直接调换顺序。即使用了 <code>requestAnimationFrame</code>，回调内交替读写仍可能触发同步布局。
        </p>
      </section>
    </>
  )
}
