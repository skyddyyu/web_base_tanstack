export const scriptParsingVariants = [
  { id: 'blocking', label: '原始版', path: '/_script-parsing-lab/blocking.html' },
  { id: 'optimized', label: '优化版', path: '/_script-parsing-lab/optimized.html' },
] as const

export const scriptParsingMarks = {
  html: 'lab:html-tail',
  runtime: 'lab:runtime-executed',
  plugin: 'lab:plugin-executed',
} as const
