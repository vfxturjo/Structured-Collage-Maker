<template>
  <div ref="containerRef" class="lgraph-canvas-container"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { LGraph, LGraphCanvas } from '@comfyorg/litegraph'
import { useGraphStore } from '@/stores/graphStore'
import { initializeNodes } from '@/nodes'

const props = defineProps<{
  graphId?: number
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const graphStore = useGraphStore()
let graph: LGraph | null = null
let canvas: LGraphCanvas | null = null

onMounted(() => {
  if (!containerRef.value) return

  // Initialize all node types
  initializeNodes()

  // Create graph instance
  graph = new LGraph()
  graphStore.setGraph(graph)

  // Create canvas - LGraphCanvas creates its own canvas element
  canvas = new LGraphCanvas(containerRef.value as any, graph, {
    autoresize: true
  })

  // Load graph if ID provided
  if (props.graphId) {
    graphStore.loadGraph(props.graphId)
  }
})

onBeforeUnmount(() => {
  if (canvas) {
    // Clean up canvas if needed
    if (containerRef.value) {
      containerRef.value.innerHTML = ''
    }
  }
  if (graph) {
    graph.clear()
  }
  graphStore.setGraph(null)
})

watch(() => props.graphId, async (newId) => {
  if (newId && graph) {
    await graphStore.loadGraph(newId)
  }
})
</script>

<style scoped>
.lgraph-canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
  background: #1e1e1e;
}
</style>

