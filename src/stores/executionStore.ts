import { defineStore } from 'pinia'
import { orchestrator, type ExecutionResult } from '@/workers/orchestrator'
import type { LGraph } from '@comfyorg/litegraph'

export interface QueuedGraph {
  id: string
  graph: LGraph | any
  graphData: string
  status: 'pending' | 'running' | 'completed' | 'error'
  results?: Map<number, ExecutionResult>
  error?: string
}

export const useExecutionStore = defineStore('execution', {
  state: () => ({
    queue: [] as QueuedGraph[],
    currentExecution: null as QueuedGraph | null,
    maxWorkers: 4
  }),

  actions: {
    async initialize() {
      await orchestrator.initialize()
      orchestrator.setMaxWorkers(this.maxWorkers)
    },

    async queueGraph(graph: LGraph | any, graphData: string): Promise<string> {
      const id = `graph-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      
      const queued: QueuedGraph = {
        id,
        graph,
        graphData,
        status: 'pending'
      }

      this.queue.push(queued)
      
      // Start processing if not already running
      if (!this.currentExecution) {
        this.processQueue()
      }

      return id
    },

    async runGraph(graph: LGraph | any): Promise<Map<number, ExecutionResult>> {
      if (!this.currentExecution) {
        await this.initialize()
      }

      try {
        const results = await orchestrator.executeGraph(graph)
        return results
      } catch (error) {
        console.error('Graph execution failed:', error)
        throw error
      }
    },

    async processQueue() {
      while (this.queue.length > 0) {
        const next = this.queue.find(g => g.status === 'pending')
        if (!next) break

        this.currentExecution = next
        next.status = 'running'

        try {
          const results = await orchestrator.executeGraph(next.graph)
          next.results = results
          next.status = 'completed'
        } catch (error) {
          next.status = 'error'
          next.error = error instanceof Error ? error.message : String(error)
        }

        this.currentExecution = null
      }
    },

    setMaxWorkers(count: number) {
      this.maxWorkers = count
      orchestrator.setMaxWorkers(count)
    },

    clearQueue() {
      this.queue = []
      this.currentExecution = null
    }
  }
})

