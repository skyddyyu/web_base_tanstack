export const scriptDiscoveryDelay = 900

export const preconnectVariants = [
  { id: 'cold', label: '无 preconnect', path: '/_preconnect-lab/cold.html' },
  { id: 'warm', label: '有 preconnect', path: '/_preconnect-lab/warm.html' },
] as const
