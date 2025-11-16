import workerpool from 'workerpool'
import type { LGraph } from '@comfyorg/litegraph'
import { computeExecutionOrder } from '@/utils/topologicalSort'

export interface ExecutionTask {
  nodeId: number
  nodeType: string
  inputs: any[]
  parameters: Record<string, any>
}

export interface ExecutionResult {
  nodeId: number
  output: any
  timestamp: number
}

class GraphOrchestrator {
  private pool: workerpool.WorkerPool | null = null
  private maxWorkers: number = 4

  constructor(maxWorkers: number = 4) {
    this.maxWorkers = maxWorkers
  }

  async initialize(): Promise<void> {
    if (this.pool) {
      await this.terminate()
    }

    // Create worker pool
    this.pool = workerpool.pool(new URL('./processor.worker.ts', import.meta.url).href, {
      maxWorkers: this.maxWorkers
    })
  }

  async executeGraph(graph: LGraph): Promise<Map<number, ExecutionResult>> {
    if (!this.pool) {
      await this.initialize()
    }

    const executionOrder = computeExecutionOrder(graph)
    const results = new Map<number, ExecutionResult>()

    // Execute nodes in topological order
    for (const nodeId of executionOrder) {
      const node = graph.getNodeById(nodeId)
      if (!node) continue

      // Skip bypassed nodes
      if ((node as any).mode === 4) {
        continue
      }

      // Collect inputs from connected nodes
      const inputs: any[] = []
      if (node.inputs) {
        for (const input of node.inputs) {
          const link = input.link as any
          if (link && link.origin_id) {
            const sourceNode = graph.getNodeById(link.origin_id)
            if (sourceNode && results.has(link.origin_id)) {
              const sourceResult = results.get(link.origin_id)!
              inputs.push(sourceResult.output)
            }
          }
        }
      }

      // Create execution task
      const task: ExecutionTask = {
        nodeId,
        nodeType: node.type || 'unknown',
        inputs,
        parameters: (node as any).properties || {}
      }

      // Execute task in worker pool
      try {
        const result = await this.pool!.exec('processNodeTask', [task])
        results.set(nodeId, result)
      } catch (error) {
        console.error(`Error executing node ${nodeId}:`, error)
        throw error
      }
    }

    return results
  }

  async terminate(): Promise<void> {
    if (this.pool) {
      await this.pool.terminate()
      this.pool = null
    }
  }

  setMaxWorkers(count: number): void {
    this.maxWorkers = count
    if (this.pool) {
      this.terminate().then(() => this.initialize())
    }
  }
}

export const orchestrator = new GraphOrchestrator()

