<template>
  <div
    v-if="visible"
    class="context-menu"
    :style="{ left: `${x}px`, top: `${y}px` }"
    @click.stop
  >
    <div class="menu-item" @click="handleBypass">
      {{ nodeBypassed ? 'Enable' : 'Bypass' }}
    </div>
    <div v-if="hasImageOutput" class="menu-item" @click="handlePreview">
      Preview Output
    </div>
    <div class="menu-item" @click="handleCollapse">
      {{ nodeCollapsed ? 'Expand' : 'Collapse' }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount } from 'vue'
import type { LGraphNode } from '@comfyorg/litegraph'

const props = defineProps<{
  node: LGraphNode | null
  visible: boolean
  x: number
  y: number
}>()

const emit = defineEmits<{
  bypass: [node: LGraphNode]
  preview: [node: LGraphNode]
  collapse: [node: LGraphNode]
  close: []
}>()

const nodeBypassed = computed(() => {
  return props.node && (props.node as any).mode === 4
})

const nodeCollapsed = computed(() => {
  return props.node && (props.node as any).collapsed === true
})

const hasImageOutput = computed(() => {
  return props.node?.outputs?.some(output => output.type === 'IMAGE')
})

function handleBypass() {
  if (props.node) {
    emit('bypass', props.node)
  }
  emit('close')
}

function handlePreview() {
  if (props.node) {
    emit('preview', props.node)
  }
  emit('close')
}

function handleCollapse() {
  if (props.node) {
    emit('collapse', props.node)
  }
  emit('close')
}

function handleClickOutside(_event: MouseEvent) {
  if (props.visible) {
    emit('close')
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.context-menu {
  position: fixed;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 10000;
  min-width: 150px;
}

.menu-item {
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background 0.2s;
}

.menu-item:hover {
  background: #f5f5f5;
}

.menu-item:not(:last-child) {
  border-bottom: 1px solid #eee;
}
</style>

