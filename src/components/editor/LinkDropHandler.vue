<template>
  <div v-if="showSearch" class="node-search-overlay" @click="closeSearch">
    <div class="node-search-box" @click.stop>
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search for compatible nodes..."
        @keyup.enter="selectFirstResult"
        autofocus
      />
      <div class="search-results">
        <div
          v-for="nodeType in filteredNodes"
          :key="nodeType"
          class="search-result-item"
          @click="selectNode(nodeType)"
        >
          {{ getNodeTitle(nodeType) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { getNodeTypes } from '@/nodes'
import { LiteGraph } from '@comfyorg/litegraph'
import { useGraphStore } from '@/stores/graphStore'

const props = defineProps<{
  show: boolean
  slotType: string
  position: { x: number; y: number }
}>()

const emit = defineEmits<{
  close: []
  nodeSelected: [nodeType: string]
}>()

const graphStore = useGraphStore()
const searchQuery = ref('')
const showSearch = computed(() => props.show)

const allNodes = getNodeTypes()

const filteredNodes = computed(() => {
  if (!searchQuery.value) return allNodes.slice(0, 10)
  
  const query = searchQuery.value.toLowerCase()
  return allNodes
    .filter(nodeType => {
      const title = getNodeTitle(nodeType).toLowerCase()
      return title.includes(query)
    })
    .slice(0, 10)
})

function getNodeTitle(nodeType: string): string {
  const parts = nodeType.split('/')
  return parts[parts.length - 1] || nodeType
}

function selectNode(nodeType: string) {
  if (graphStore.currentGraph) {
    const node = LiteGraph.createNode(nodeType)
    if (node) {
      node.pos = [props.position.x, props.position.y]
      graphStore.currentGraph.add(node)
      emit('nodeSelected', nodeType)
    }
  }
  closeSearch()
}

function selectFirstResult() {
  if (filteredNodes.value.length > 0) {
    selectNode(filteredNodes.value[0])
  }
}

function closeSearch() {
  searchQuery.value = ''
  emit('close')
}
</script>

<style scoped>
.node-search-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.node-search-box {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  min-width: 400px;
  max-height: 500px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}

.node-search-box input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  margin-bottom: 1rem;
}

.search-results {
  max-height: 400px;
  overflow-y: auto;
}

.search-result-item {
  padding: 0.75rem;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.2s;
}

.search-result-item:hover {
  background: #f5f5f5;
}
</style>

