/**
 * Memory monitoring using performance.measureUserAgentSpecificMemory()
 * Requires crossOriginIsolated context
 */
export interface MemoryInfo {
  bytes: number
  breakdown: Array<{
    bytes: number
    types: string[]
    userAgentSpecificTypes: string[]
  }>
}

/**
 * Measure current memory usage
 */
export async function measureMemory(): Promise<MemoryInfo | null> {
  if (!window.crossOriginIsolated) {
    console.warn('Memory measurement requires crossOriginIsolated context')
    return null
  }

  if (!('measureUserAgentSpecificMemory' in performance)) {
    console.warn('measureUserAgentSpecificMemory not available')
    return null
  }

  try {
    const result = await (performance as any).measureUserAgentSpecificMemory()
    return result as MemoryInfo
  } catch (error) {
    console.error('Memory measurement failed:', error)
    return null
  }
}

/**
 * Format memory bytes to human-readable string
 */
export function formatMemory(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`
}

/**
 * Monitor memory usage periodically
 */
export function startMemoryMonitoring(
  callback: (info: MemoryInfo) => void,
  interval: number = 5000
): () => void {
  let intervalId: number | null = null

  const checkMemory = async () => {
    const info = await measureMemory()
    if (info) {
      callback(info)
    }
  }

  intervalId = window.setInterval(checkMemory, interval)

  return () => {
    if (intervalId !== null) {
      clearInterval(intervalId)
    }
  }
}

