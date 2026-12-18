import { createFileRoute } from "@tanstack/react-router";
import { FiberExperiment } from "@/components/fiber/experiment";
import { siteName } from "@/lib/catalog";

export const Route = createFileRoute("/fiber")({
  head: () => ({ meta: [{ title: `Fiber 架构 · ${siteName}` }] }),
  component: FiberPage,
});

function FiberPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
        Fiber 架构
      </h1>
      <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">
        React
        需要找出组件树中哪些地方变了，这个过程叫作协调（Reconciliation）。Fiber
        是 React 实现协调的内部架构。它把渲染工作拆成一个个能记录进度的单元，让
        React 在并发渲染时可以暂停不紧急的列表更新，先让浏览器响应按键。
      </p>

      <FiberExperiment />

      <section className="mt-8" aria-labelledby="fiber-tree">
        <h2 id="fiber-tree" className="text-lg font-semibold">
          暂停后，React 怎么知道下一步做什么？
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          早期的 React 通过递归处理组件树。从父节点深入子节点时，执行到哪一步由
          JavaScript 调用栈记录。一次更新开始后，React
          很难在中途退出，再从原处继续。树越大，主线程就可能被连续占用越久。
        </p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Fiber 把这些信息从调用栈搬到了对象里。一个 Fiber
          节点可以代表一个组件或 DOM
          元素，记录它的类型、属性、状态和待处理的更新。节点间的引用告诉 React
          下一步去哪儿。
        </p>
        <div className="mt-4 grid items-center gap-4 rounded-lg bg-muted/50 p-4 text-sm leading-6 sm:grid-cols-[14rem_1fr]">
          <pre className="overflow-x-auto">
            <code>{`List
├── Item 1
├── Item 2
└── Item 3`}</code>
          </pre>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt>
              <code>child</code>
            </dt>
            <dd>从 List 进入第一个子节点 Item 1。</dd>
            <dt>
              <code>sibling</code>
            </dt>
            <dd>从 Item 1 移到同级的 Item 2。</dd>
            <dt>
              <code>return</code>
            </dt>
            <dd>处理完 Item 3，没有下一个兄弟节点，就回到 List。</dd>
          </dl>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          比如处理完 Item 1 时，React 可以记下下一个工作单元 Item
          2，先把主线程交还给浏览器。如果这次计算仍然有效，就继续处理 Item
          2；如果新的更新让之前的结果过时，也可以丢弃草稿重新计算。
        </p>
      </section>

      <section className="mt-8" aria-labelledby="fiber-phases">
        <h2 id="fiber-phases" className="text-lg font-semibold">
          为什么不会看到只更新了一半的列表？
        </h2>
        <dl className="mt-3 divide-y border-y text-sm leading-6">
          <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">渲染阶段（Render）</dt>
            <dd className="text-muted-foreground">
              React
              保留当前界面对应的树（current），在另一棵工作树（workInProgress）上计算变化。并发渲染可以在工作单元之间暂停，此时用户看到的仍是已提交的列表。
            </dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">提交阶段（Commit）</dt>
            <dd className="text-muted-foreground">
              新列表准备好后，React 同步把需要的改动应用到
              DOM。试着把按键时刻拖到 85
              ms：此时两版都在提交，输入都得等这一段结束。
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Fiber 仍然在主线程上工作，同步更新也使用
          Fiber。如果一个组件在返回前就要连续计算 80 ms，React
          无法从这个函数中间切走。此时需要减少计算量，或把工作拆给多个子组件。
        </p>
      </section>

      <section className="mt-8" aria-labelledby="fiber-search">
        <h2 id="fiber-search" className="text-lg font-semibold">
          实际写 React 时，怎么让输入优先？
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          如果列表展示的是搜索结果，每次按键都会改变列表内容。可以用{" "}
          <code>useDeferredValue</code>{" "}
          让输入框立即使用新值，而渲染开销大的结果列表暂时沿用旧值。
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-4 text-sm leading-6">
          <code>{`import { memo, useDeferredValue, useState } from 'react'

const Results = memo(SearchResults)

function SearchPage() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)

  return (
    <>
      <input aria-label="搜索" value={query}
        onChange={event => setQuery(event.target.value)} />
      <Results query={deferredQuery} />
    </>
  )
}`}</code>
        </pre>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          假设已有一个 <code>SearchResults</code>{" "}
          组件。输入框先更新时，列表收到的参数没变，<code>memo</code>{" "}
          让它可以跳过这次渲染。随后 React
          尝试用新值渲染列表。如果你又按了一个键，React
          可以放弃过时的结果，优先更新输入框。这样做改善的是输入响应，并没有让列表本身算得更快。
        </p>
        <p className="mt-3 flex flex-wrap gap-4 text-sm text-teal-800 underline underline-offset-4">
          <a href="https://react.dev/blog/2022/03/29/react-v18#what-is-concurrent-react">
            React 并发渲染
          </a>
          <a href="https://react.dev/reference/react/useDeferredValue">
            useDeferredValue 示例
          </a>
          <a href="https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactInternalTypes.js">
            Fiber 节点源码
          </a>
          <a href="https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberWorkLoop.js">
            React 工作循环源码
          </a>
        </p>
        <p className="mt-3 text-sm text-teal-800 underline underline-offset-4">
          <a href="https://zhuanlan.zhihu.com/p/7325722159">
            深入理解fiber架构
          </a>
        </p>
      </section>
    </>
  );
}
