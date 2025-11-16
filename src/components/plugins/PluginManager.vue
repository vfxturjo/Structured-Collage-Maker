<template>
  <div class="plugin-manager">
    <h2>Plugin Manager</h2>
    
    <div class="plugin-list">
      <h3>Available Plugins</h3>
      <div
        v-for="plugin in availablePlugins"
        :key="plugin.id"
        class="plugin-item"
      >
        <div class="plugin-info">
          <h4>{{ plugin.name }}</h4>
          <p>{{ plugin.description }}</p>
          <small>Version {{ plugin.version }} by {{ plugin.author }}</small>
        </div>
        <button
          @click="installPlugin(plugin)"
          :disabled="isInstalled(plugin.id)"
        >
          {{ isInstalled(plugin.id) ? 'Installed' : 'Install' }}
        </button>
      </div>
    </div>

    <div class="plugin-list">
      <h3>Installed Plugins</h3>
      <div
        v-for="plugin in installedPlugins"
        :key="plugin.id"
        class="plugin-item"
      >
        <div class="plugin-info">
          <h4>{{ plugin.name }}</h4>
          <p>{{ plugin.description }}</p>
        </div>
        <button @click="uninstallPlugin(plugin.id)" class="btn-danger">
          Uninstall
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { pluginRegistry, type PluginManifest } from '@/plugins/PluginRegistry'

const availablePlugins = ref<PluginManifest[]>([])
const installedPlugins = ref<PluginManifest[]>([])

async function loadPlugins() {
  availablePlugins.value = await pluginRegistry.loadRegistry()
  installedPlugins.value = pluginRegistry.getInstalledPlugins()
}

function isInstalled(pluginId: string): boolean {
  return installedPlugins.value.some(p => p.id === pluginId)
}

async function installPlugin(plugin: PluginManifest) {
  try {
    await pluginRegistry.installPlugin(plugin)
    await loadPlugins()
  } catch (error) {
    alert(`Failed to install plugin: ${error}`)
  }
}

async function uninstallPlugin(pluginId: string) {
  try {
    await pluginRegistry.uninstallPlugin(pluginId)
    await loadPlugins()
  } catch (error) {
    alert(`Failed to uninstall plugin: ${error}`)
  }
}

onMounted(() => {
  loadPlugins()
})
</script>

<style scoped>
.plugin-manager {
  padding: 2rem;
}

.plugin-list {
  margin-bottom: 2rem;
}

.plugin-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.plugin-info h4 {
  margin: 0 0 0.5rem 0;
}

.plugin-info p {
  margin: 0 0 0.25rem 0;
  color: #666;
}

.plugin-info small {
  color: #999;
}

.btn-danger {
  background: #dc3545;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.btn-danger:hover {
  background: #c82333;
}
</style>

