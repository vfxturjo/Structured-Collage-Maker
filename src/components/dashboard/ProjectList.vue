<template>
  <table class="project-table">
    <thead>
      <tr>
        <th>Name</th>
        <th>Last Modified</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="project in projects" :key="project.id">
        <td>{{ project.name }}</td>
        <td>{{ formatDate(project.lastModified) }}</td>
        <td>
          <button @click="handleRun(project.id)">Run</button>
          <button @click="handleOpen(project.id)">Open</button>
          <button @click="handleDelete(project.id)">Delete</button>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { db } from '@/db'
import type { Workflow } from '@/db/schema'

const projects = ref<Workflow[]>([])

const emit = defineEmits<{
  delete: [id: number]
  run: [id: number]
  open: [id: number]
}>()

function handleRun(id: number | undefined) {
  if (id) emit('run', id)
}

function handleOpen(id: number | undefined) {
  if (id) emit('open', id)
}

function handleDelete(id: number | undefined) {
  if (id) emit('delete', id)
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString()
}

onMounted(async () => {
  projects.value = await db.workflows.orderBy('lastModified').reverse().toArray()
})
</script>

<style scoped>
.project-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.project-table th,
.project-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.project-table th {
  background: #f5f5f5;
  font-weight: 600;
}

.project-table button {
  padding: 0.25rem 0.75rem;
  margin-right: 0.5rem;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}
</style>

