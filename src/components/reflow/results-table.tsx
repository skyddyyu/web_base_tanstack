import { variants, type Results } from '@/lib/reflow-lab'

export function ResultsTable({ count, results }: { count: number; results: Results }) {
  const { interleaved, batched } = results
  const delta = interleaved !== undefined && batched !== undefined ? batched - interleaved : undefined
  const percent = delta !== undefined && interleaved !== undefined && interleaved > 0
    ? delta / interleaved * 100
    : undefined

  return (
    <div className="mt-6 overflow-x-auto rounded-xl border">
      <table className="w-full text-left text-sm whitespace-nowrap tabular-nums">
        <caption className="px-4 pt-4 pb-2 text-left font-medium whitespace-normal">
          各版最近一次结果 · 差值为优化版减去未优化版，负值表示耗时减少
        </caption>
        <thead className="border-b bg-muted/40 text-muted-foreground">
          <tr>
            {['版本', '元素数量', '同步操作耗时', '耗时差值', '耗时变化 (%)'].map((title) => (
              <th key={title} scope="col" className="px-4 py-2 font-medium">{title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {variants.map(({ id, label }) => (
            <tr key={id} className={id === 'interleaved' ? 'border-b' : 'bg-teal-50 text-teal-950'}>
              <th scope="row" className="px-4 py-3 font-medium">{label}</th>
              <td className="px-4 py-3">{count}</td>
              <td className="px-4 py-3 font-mono">{results[id] === undefined ? '待运行' : `${results[id].toFixed(2)} ms`}</td>
              <td className="px-4 py-3">{id === 'interleaved' ? '基准' : delta === undefined ? '—' : `${delta.toFixed(2)} ms`}</td>
              <td className="px-4 py-3">{id === 'interleaved' ? '基准' : percent === undefined ? '—' : `${percent.toFixed(1)}%`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
