<template>
  <div class="editor">
    <ViewToggle :simple-mode="simpleMode" @toggle="simpleMode = !simpleMode" />
    <div v-if="simpleMode">
      <SimpleUI />
    </div>
    <div v-else>
      <EditorMenuBar />
      <div class="editor-content">
        <NodePalette />
        <LGraphCanvas :graph-id="id" />
      </div>
      <ExecutionProgress />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, ref } from 'vue'
import EditorMenuBar from '@/components/editor/EditorMenuBar.vue'
import NodePalette from '@/components/editor/NodePalette.vue'
import LGraphCanvas from '@/components/editor/LGraphCanvas.vue'
import ExecutionProgress from '@/components/editor/ExecutionProgress.vue'
import ViewToggle from '@/components/editor/ViewToggle.vue'
import SimpleUI from '@/components/simple/SimpleUI.vue'

const props = defineProps<{
  id?: string
}>()

const id = props.id ? parseInt(props.id) : undefined
const simpleMode = ref(false)
</script>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 64px);
  overflow: hidden;
}

.editor-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}
</style>

