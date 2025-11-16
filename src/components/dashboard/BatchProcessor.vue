<template>
  <div class="batch-processor">
    <h3>Batch Processing</h3>
    <div class="batch-list">
      <div
        v-for="item in batchQueue"
        :key="item.id"
        class="batch-item"
      >
        <span>{{ item.name }}</span>
        <span class="status" :class="item.status">
          {{ item.status }}
        </span>
        <button @click="removeFromQueue(item.id)">Remove</button>
      </div>
    </div>
    <button @click="processBatch" :disabled="batchQueue.length === 0">
      Process All
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { db } from '@/db'

interface BatchItem {
  id: number
  name: string
  status: 'pending' | 'running' | 'completed' | 'error'
}

const batchQueue = ref<BatchItem[]>([])

async function processBatch() {
  for (const item of batchQueue.value) {
    if (item.status === 'pending') {
      item.status = 'running'
      try {
        const workflow = await db.workflows.get(item.id)
        if (workflow) {
          // Load and execute graph
          // Implementation would load graph and execute
        }
        item.status = 'completed'
      } catch (error) {
        item.status = 'error'
      }
    }
  }
}

function removeFromQueue(id: number) {
  batchQueue.value = batchQueue.value.filter(item => item.id !== id)
}
</script>

<style scoped>
.batch-processor {
  padding: 1rem;
  background: #f5f5f5;
  border-radius: 8px;
}

.batch-list {
  margin: 1rem 0;
}

.batch-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: white;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.status {
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.875rem;
}

.status.pending {
  background: #ffc107;
}

.status.running {
  background: #007bff;
  color: white;
}

.status.completed {
  background: #28a745;
  color: white;
}

.status.error {
  background: #dc3545;
  color: white;
}
</style>

