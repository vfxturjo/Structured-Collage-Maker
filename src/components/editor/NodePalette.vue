<template>
  <div class="node-palette">
    <div class="palette-header">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search nodes..."
        class="search-input"
      />
    </div>
    <div class="palette-content">
      <div
        v-for="(nodes, category) in filteredCategories"
        :key="category"
        class="category"
      >
        <h3 class="category-title">{{ category }}</h3>
        <div
          v-for="nodeType in nodes"
          :key="nodeType"
          class="node-item"
          @click="addNode(nodeType)"
        >
          {{ getNodeTitle(nodeType) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { getNodeTypesByCategory } from '@/nodes'
import { useGraphStore } from '@/stores/graphStore'
import { LiteGraph } from '@comfyorg/litegraph'

const searchQuery = ref('')
const graphStore = useGraphStore()

const categories = computed(() => getNodeTypesByCategory())

const filteredCategories = computed(() => {
  if (!searchQuery.value) return categories.value

  const query = searchQuery.value.toLowerCase()
  const filtered: Record<string, string[]> = {}

  Object.entries(categories.value).forEach(([category, nodes]) => {
    const matching = nodes.filter(nodeType =>
      nodeType.toLowerCase().includes(query) ||
      getNodeTitle(nodeType).toLowerCase().includes(query)
    )
    if (matching.length > 0) {
      filtered[category] = matching
    }
  })

  return filtered
})

function getNodeTitle(nodeType: string): string {
  const parts = nodeType.split('/')
  return parts[parts.length - 1] || nodeType
}

function addNode(nodeType: string) {
  if (!graphStore.currentGraph) return

  const node = LiteGraph.createNode(nodeType)
  if (node) {
    graphStore.currentGraph.add(node)
    graphStore.setGraphData(JSON.stringify(graphStore.currentGraph.serialize()))
  }
}
</script>

<style scoped>
.node-palette {
  width: 250px;
  background: #f5f5f5;
  border-right: 1px solid #ddd;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.palette-header {
  padding: 1rem;
  border-bottom: 1px solid #ddd;
}

.search-input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.palette-content {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.category {
  margin-bottom: 1rem;
}

.category-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #666;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
}

.node-item {
  padding: 0.5rem;
  margin-bottom: 0.25rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
}

.node-item:hover {
  background: #e5e5e5;
}
</style>

