import { defineStore } from 'pinia'
import type { LGraph } from '@comfyorg/litegraph'
import { db } from '@/db'

export interface GraphState {
  currentGraph: LGraph | null
  graphData: string | null
  isDirty: boolean
}

export const useGraphStore = defineStore('graph', {
  state: (): GraphState => ({
    currentGraph: null,
    graphData: null,
    isDirty: false
  }),

  actions: {
    setGraph(graph: LGraph | null) {
      this.currentGraph = graph
      this.isDirty = false
    },

    setGraphData(data: string) {
      this.graphData = data
      this.isDirty = true
    },

    async saveGraph(workflowId?: number, name: string = 'Untitled') {
      if (!this.currentGraph) return

      const graphData = JSON.stringify(this.currentGraph.serialize())
      
      if (workflowId) {
        await db.workflows.update(workflowId, {
          graphData,
          lastModified: Date.now()
        })
      } else {
        await db.workflows.add({
          name,
          graphData,
          lastModified: Date.now()
        })
      }
      
      this.isDirty = false
    },

    async loadGraph(workflowId: number) {
      const workflow = await db.workflows.get(workflowId)
      if (workflow && this.currentGraph) {
        this.currentGraph.configure(JSON.parse(workflow.graphData) as any)
        this.graphData = workflow.graphData
        this.isDirty = false
      }
    }
  }
})

