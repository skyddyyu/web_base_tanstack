export const variants = [
  { id: 'interleaved', label: '未优化版' },
  { id: 'batched', label: '优化版' },
] as const

export type Variant = (typeof variants)[number]['id']
export type Results = Partial<Record<Variant, number>>

function growInterleaved(bars: HTMLElement[]) {
  for (const bar of bars) {
    bar.style.width = `${bar.offsetWidth + 10}px`
  }
}

function growBatched(bars: HTMLElement[]) {
  const widths = bars.map((bar) => bar.offsetWidth)
  bars.forEach((bar, index) => {
    bar.style.width = `${widths[index] + 10}px`
  })
}

export function restoreBars(container: HTMLDivElement) {
  const bars = Array.from(container.querySelectorAll<HTMLDivElement>(':scope > div'))
  for (const bar of bars) bar.style.removeProperty('width')
  container.scrollTop = 0
  return bars
}

export function measureGrowth(bars: HTMLElement[], variant: Variant) {
  const grow = variant === 'interleaved' ? growInterleaved : growBatched
  const name = `reflow:${variant}`
  performance.clearMarks(`${name}:start`)
  performance.clearMarks(`${name}:end`)
  performance.clearMeasures(name)

  performance.mark(`${name}:start`)
  const start = performance.now()
  grow(bars)
  const duration = performance.now() - start
  performance.mark(`${name}:end`)
  performance.measure(name, `${name}:start`, `${name}:end`)
  return duration
}
