<template>
  <div
    v-if="nodeState !== 'clean'"
    :class="['node-state-indicator', `state-${nodeState}`]"
    :title="stateTooltip"
  ></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { LGraphNode } from '@comfyorg/litegraph'
import { getNodeState } from '@/utils/nodeState'

const props = defineProps<{
  node: LGraphNode
}>()

const nodeState = computed(() => getNodeState(props.node))

const stateTooltip = computed(() => {
  switch (nodeState.value) {
    case 'dirty':
      return 'Node parameters have been changed'
    case 'check':
      return 'Node is outdated (upstream changes detected)'
    default:
      return ''
  }
})
</script>

<style scoped>
.node-state-indicator {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
}

.state-dirty {
  background: #ff6b6b;
}

.state-check {
  background: #ffd93d;
}
</style>

