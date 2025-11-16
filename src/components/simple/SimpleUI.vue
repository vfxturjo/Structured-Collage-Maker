<template>
  <div class="simple-ui">
    <h2>Simple Image Processor</h2>
    
    <div class="form-section">
      <label>Source Images</label>
      <input
        type="file"
        multiple
        accept="image/*"
        @change="handleFileSelect"
      />
      <div v-if="selectedFiles.length > 0" class="file-list">
        {{ selectedFiles.length }} file(s) selected
      </div>
    </div>

    <div class="form-section">
      <label>Filter</label>
      <select v-model="selectedFilter">
        <option value="">None</option>
        <option value="grayscale">Grayscale</option>
        <option value="sepia">Sepia</option>
      </select>
    </div>

    <div class="form-section">
      <label>Resize</label>
      <div class="resize-controls">
        <input
          type="number"
          v-model.number="resizeWidth"
          placeholder="Width"
        />
        <span>×</span>
        <input
          type="number"
          v-model.number="resizeHeight"
          placeholder="Height"
        />
      </div>
    </div>

    <div class="form-section">
      <label>Output Format</label>
      <select v-model="outputFormat">
        <option value="png">PNG</option>
        <option value="jpeg">JPEG</option>
        <option value="webp">WebP</option>
      </select>
    </div>

    <button @click="handleRun" class="btn-run" :disabled="selectedFiles.length === 0">
      Run Processing
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { generateGraphFromSimpleUI } from '@/utils/graphGenerator'
import { useGraphStore } from '@/stores/graphStore'
import { useExecutionStore } from '@/stores/executionStore'

const graphStore = useGraphStore()
const executionStore = useExecutionStore()

const selectedFiles = ref<File[]>([])
const selectedFilter = ref('')
const resizeWidth = ref<number | null>(null)
const resizeHeight = ref<number | null>(null)
const outputFormat = ref('png')

function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files) {
    selectedFiles.value = Array.from(input.files)
  }
}

async function handleRun() {
  if (selectedFiles.value.length === 0 || !graphStore.currentGraph) return

  // Generate graph from simple UI inputs
  const graphData = generateGraphFromSimpleUI({
    files: selectedFiles.value,
    filter: selectedFilter.value,
    resizeWidth: resizeWidth.value,
    resizeHeight: resizeHeight.value,
    outputFormat: outputFormat.value
  })

  // Load generated graph
  graphStore.currentGraph.configure(graphData as any)
  graphStore.setGraphData(JSON.stringify(graphData))

  // Execute graph
  await executionStore.initialize()
  await executionStore.runGraph(graphStore.currentGraph as any)
}
</script>

<style scoped>
.simple-ui {
  padding: 2rem;
  max-width: 600px;
  margin: 0 auto;
}

.form-section {
  margin-bottom: 1.5rem;
}

.form-section label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.form-section input[type="file"],
.form-section select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.resize-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.resize-controls input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.file-list {
  margin-top: 0.5rem;
  color: #666;
  font-size: 0.875rem;
}

.btn-run {
  width: 100%;
  padding: 1rem;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1.1rem;
  cursor: pointer;
  margin-top: 1rem;
}

.btn-run:hover:not(:disabled) {
  background: #0056b3;
}

.btn-run:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>

