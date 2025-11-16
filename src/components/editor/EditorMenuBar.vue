<template>
  <div class="editor-menu-bar">
    <div class="menu-left">
      <button @click="handleSave" :disabled="!canSave">Save</button>
      <button @click="handleLoad">Load</button>
      <button @click="handleExport">Export</button>
    </div>
    <div class="menu-right">
      <button @click="handleRun" :disabled="!canRun">Run Graph</button>
      <button @click="handleQueue" :disabled="!canRun">Queue Graph</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGraphStore } from '@/stores/graphStore'
import { useExecutionStore } from '@/stores/executionStore'
import { exportGraph } from '@/utils/graphSerialization'

const executionStore = useExecutionStore()

const graphStore = useGraphStore()

const canSave = computed(() => graphStore.currentGraph !== null)
const canRun = computed(() => graphStore.currentGraph !== null)

function handleSave() {
  if (graphStore.currentGraph) {
    graphStore.saveGraph()
  }
}

function handleLoad() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file && graphStore.currentGraph) {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const data = event.target?.result as string
          if (graphStore.currentGraph) {
            const graphData = JSON.parse(data)
            graphStore.currentGraph.configure(graphData as any)
            graphStore.setGraphData(data)
          }
        } catch (error) {
          console.error('Failed to load graph:', error)
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

function handleExport() {
  if (graphStore.currentGraph) {
    exportGraph(graphStore.currentGraph as any)
  }
}

async function handleRun() {
  if (!graphStore.currentGraph) return
  
  try {
    await executionStore.initialize()
    await executionStore.runGraph(graphStore.currentGraph as any)
  } catch (error) {
    console.error('Execution failed:', error)
    alert('Graph execution failed. Check console for details.')
  }
}

async function handleQueue() {
  if (!graphStore.currentGraph || !graphStore.graphData) return
  
  try {
    await executionStore.initialize()
    await executionStore.queueGraph(graphStore.currentGraph as any, graphStore.graphData)
  } catch (error) {
    console.error('Queue failed:', error)
    alert('Failed to queue graph. Check console for details.')
  }
}
</script>

<style scoped>
.editor-menu-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: #2d2d2d;
  color: white;
  border-bottom: 1px solid #444;
}

.menu-left,
.menu-right {
  display: flex;
  gap: 0.5rem;
}

button {
  padding: 0.5rem 1rem;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background 0.2s;
}

button:hover:not(:disabled) {
  background: #0056b3;
}

button:disabled {
  background: #555;
  cursor: not-allowed;
  opacity: 0.5;
}
</style>

