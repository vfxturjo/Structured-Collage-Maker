<template>
  <aside class="sidebar">
    <nav>
      <router-link to="/" class="nav-link">Projects</router-link>
      <router-link to="/editor" class="nav-link">Editor</router-link>
      <a href="#" class="nav-link" @click.prevent="showAddons">Add-ons</a>
      <a href="#" class="nav-link" @click.prevent="showSettings">Settings</a>
    </nav>
    <SettingsModal :visible="showSettingsModal" @close="showSettingsModal = false" />
    <div v-if="showPluginManager" class="plugin-manager-overlay" @click="showPluginManager = false">
      <div class="plugin-manager-container" @click.stop>
        <button @click="showPluginManager = false" class="close-btn">×</button>
        <PluginManager />
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import SettingsModal from '@/components/settings/SettingsModal.vue'
import PluginManager from '@/components/plugins/PluginManager.vue'

const showSettingsModal = ref(false)
const showPluginManager = ref(false)

function showSettings() {
  showSettingsModal.value = true
}

function showAddons() {
  showPluginManager.value = true
}
</script>

<style scoped>
.sidebar {
  width: 250px;
  background: #f5f5f5;
  padding: 1.5rem;
  min-height: 100vh;
}

.nav-link {
  display: block;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  text-decoration: none;
  color: #333;
  border-radius: 4px;
  transition: background 0.2s;
}

.nav-link:hover {
  background: #e5e5e5;
}

.nav-link.router-link-active {
  background: #007bff;
  color: white;
}

.plugin-manager-overlay {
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

.plugin-manager-container {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  max-width: 800px;
  max-height: 90%;
  overflow: auto;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
}
</style>
