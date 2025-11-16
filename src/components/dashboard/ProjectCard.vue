<template>
  <div class="project-card">
    <div class="card-thumbnail" v-if="project.thumbnail">
      <img :src="thumbnailUrl" alt="Project thumbnail" />
    </div>
    <div class="card-content">
      <h3>{{ project.name }}</h3>
      <p class="last-modified">
        Last modified: {{ formatDate(project.lastModified) }}
      </p>
      <div class="card-actions">
        <button @click="handleRun" class="btn-run">Run Batch</button>
        <button @click="handleOpen" class="btn-open">Open Editor</button>
        <button @click="handleDuplicate" class="btn-icon" title="Duplicate">📋</button>
        <button @click="handleDelete" class="btn-icon" title="Delete">🗑️</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Workflow } from '@/db/schema'

const props = defineProps<{
  project: Workflow
}>()

const emit = defineEmits<{
  delete: [id: number]
  duplicate: [project: Workflow]
  run: [id: number]
  open: [id: number]
}>()

function handleRun() {
  if (props.project.id) emit('run', props.project.id)
}

function handleOpen() {
  if (props.project.id) emit('open', props.project.id)
}

function handleDuplicate() {
  emit('duplicate', props.project)
}

function handleDelete() {
  if (props.project.id) emit('delete', props.project.id)
}

const thumbnailUrl = computed(() => {
  if (props.project.thumbnail) {
    return URL.createObjectURL(props.project.thumbnail)
  }
  return undefined
})

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString()
}
</script>

<style scoped>
.project-card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  transition: box-shadow 0.2s;
}

.project-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.card-thumbnail {
  width: 100%;
  height: 200px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.card-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-content {
  padding: 1rem;
}

.card-content h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
}

.last-modified {
  color: #666;
  font-size: 0.875rem;
  margin: 0 0 1rem 0;
}

.card-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-run,
.btn-open {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}

.btn-run {
  background: #28a745;
  color: white;
  border-color: #28a745;
}

.btn-open {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.btn-icon {
  padding: 0.5rem;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}
</style>

