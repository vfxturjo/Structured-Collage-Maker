<template>
  <div class="view-toggle">
    <button
      @click="$emit('toggle')"
      class="toggle-btn"
      :class="{ active: simpleMode }"
    >
      {{ simpleMode ? 'Switch to Node Graph' : 'Switch to Simple UI' }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  simpleMode: boolean
}>()

defineEmits<{
  toggle: []
}>()
</script>

<style scoped>
.view-toggle {
  padding: 1rem;
  border-bottom: 1px solid #ddd;
}

.toggle-btn {
  padding: 0.75rem 1.5rem;
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}

.toggle-btn:hover {
  background: #e5e5e5;
}

.toggle-btn.active {
  background: #007bff;
  color: white;
  border-color: #007bff;
}
</style>

