import type { LGraph } from '@comfyorg/litegraph'

export function serializeGraph(graph: LGraph): string {
  return JSON.stringify(graph.serialize(), null, 2)
}

export function deserializeGraph(graph: LGraph, data: string): void {
  try {
    const graphData = JSON.parse(data)
    graph.configure(graphData)
  } catch (error) {
    console.error('Failed to deserialize graph:', error)
    throw error
  }
}

export function exportGraph(graph: LGraph): void {
  const data = serializeGraph(graph)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `workflow-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importGraph(graph: LGraph, file: File): Promise<void> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = e.target?.result as string
        deserializeGraph(graph, data)
        resolve()
      } catch (error) {
        reject(error)
      }
    }
    reader.onerror = reject
    reader.readAsText(file)
  })
}

