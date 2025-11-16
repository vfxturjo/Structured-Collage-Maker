<template>
  <div v-if="visible" class="modal-overlay" @click="close">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>Settings</h2>
        <button @click="close" class="close-btn">×</button>
      </div>
      <div class="modal-body">
        <div class="setting-item">
          <label>Worker Pool Limit</label>
          <input
            type="range"
            :value="workerPoolLimit"
            @input="updateWorkerPoolLimit"
            min="1"
            max="8"
          />
          <span>{{ workerPoolLimit }} workers</span>
        </div>
      </div>
      <div class="modal-footer">
        <button @click="close" class="btn-secondary">Close</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useExecutionStore } from '@/stores/executionStore'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const executionStore = useExecutionStore()
const workerPoolLimit = ref(executionStore.maxWorkers)

watch(() => props.visible, (newVal) => {
  if (newVal) {
    workerPoolLimit.value = executionStore.maxWorkers
  }
})

function updateWorkerPoolLimit(event: Event) {
  const value = parseInt((event.target as HTMLInputElement).value)
  workerPoolLimit.value = value
  executionStore.setMaxWorkers(value)
}

function close() {
  emit('close')
}
</script>

<style scoped>
.modal-overlay {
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

.modal-content {
  background: white;
  border-radius: 8px;
  min-width: 500px;
  max-width: 90%;
  max-height: 90%;
  overflow: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #ddd;
}

.modal-header h2 {
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
  color: #666;
}

.modal-body {
  padding: 1.5rem;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.setting-item label {
  min-width: 150px;
}

.setting-item input[type="range"] {
  flex: 1;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid #ddd;
  display: flex;
  justify-content: flex-end;
}

.btn-secondary {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}
</style>

