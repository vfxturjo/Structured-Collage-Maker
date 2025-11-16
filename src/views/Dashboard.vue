<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1>Projects</h1>
      <button @click="createNewProject" class="btn-primary">New Project</button>
    </div>

    <div class="view-toggle">
      <button 
        @click="viewMode = 'cards'"
        :class="{ active: viewMode === 'cards' }"
      >
        Cards
      </button>
      <button 
        @click="viewMode = 'list'"
        :class="{ active: viewMode === 'list' }"
      >
        List
      </button>
    </div>

    <ProjectList v-if="viewMode === 'list'" />
    <div v-else class="project-cards">
      <ProjectCard
        v-for="project in projects"
        :key="project.id"
        :project="project"
        @delete="deleteProject"
        @duplicate="duplicateProject"
        @run="runProject"
        @open="openProject"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { db } from '@/db'
import type { Workflow } from '@/db/schema'
import ProjectCard from '@/components/dashboard/ProjectCard.vue'
import ProjectList from '@/components/dashboard/ProjectList.vue'

const router = useRouter()
const viewMode = ref<'cards' | 'list'>('cards')
const projects = ref<Workflow[]>([])

async function loadProjects() {
  projects.value = await db.workflows.orderBy('lastModified').reverse().toArray()
}

async function createNewProject() {
  router.push('/editor')
}

async function deleteProject(id: number) {
  await db.workflows.delete(id)
  await loadProjects()
}

async function duplicateProject(project: Workflow) {
  await db.workflows.add({
    name: `${project.name} (Copy)`,
    graphData: project.graphData,
    lastModified: Date.now()
  })
  await loadProjects()
}

async function runProject(id: number) {
  // Will be implemented with batch processor
  console.log('Run project:', id)
}

function openProject(id: number) {
  router.push(`/editor/${id}`)
}

onMounted(() => {
  loadProjects()
})
</script>

<style scoped>
.dashboard {
  padding: 2rem;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.btn-primary {
  padding: 0.75rem 1.5rem;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.btn-primary:hover {
  background: #0056b3;
}

.view-toggle {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.view-toggle button {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  border-radius: 4px;
}

.view-toggle button.active {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.project-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}
</style>
