<template>
  <div v-if="hasActiveExecution" class="execution-progress">
    <div class="progress-header">
      <span>Execution Status</span>
      <button @click="cancelExecution" class="cancel-btn">Cancel</button>
    </div>
    <div class="progress-info">
      <p v-if="currentExecution">
        Status: <strong>{{ currentExecution.status }}</strong>
      </p>
      <p v-if="queueLength > 0">
        Queue: {{ queueLength }} graph(s) pending
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useExecutionStore } from '@/stores/executionStore'

const executionStore = useExecutionStore()

const hasActiveExecution = computed(() => {
  return executionStore.currentExecution !== null || executionStore.queue.length > 0
})

const currentExecution = computed(() => executionStore.currentExecution)

const queueLength = computed(() => {
  return executionStore.queue.filter(g => g.status === 'pending').length
})

function cancelExecution() {
  executionStore.clearQueue()
}
</script>

<style scoped>
.execution-progress {
  position: fixed;
  bottom: 1rem;
  right: 1rem;
  background: #2d2d2d;
  color: white;
  padding: 1rem;
  border-radius: 8px;
  min-width: 250px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.cancel-btn {
  padding: 0.25rem 0.75rem;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}

.cancel-btn:hover {
  background: #c82333;
}

.progress-info p {
  margin: 0.25rem 0;
  font-size: 0.875rem;
}
</style>

