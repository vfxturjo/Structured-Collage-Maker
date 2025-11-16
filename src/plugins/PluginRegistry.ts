import { LiteGraph } from '@comfyorg/litegraph'
import { db } from '@/db'
import { pluginLoader } from './PluginLoader'
import { validatePluginMessage } from './PluginSecurity'

export interface PluginManifest {
  id: string
  name: string
  description: string
  version: string
  url: string
  author: string
}

export interface PluginNodeDefinition {
  type: string
  title: string
  inputs?: any[]
  outputs?: any[]
  properties?: any
}

export interface PluginRegistration {
  type: 'register-nodes'
  nodes: PluginNodeDefinition[]
  wasm?: Record<string, string>
}

export class PluginRegistry {
  private installedPlugins: Map<string, PluginManifest> = new Map()
  private registeredNodes: Set<string> = new Set()

  /**
   * Load plugin registry from JSON
   */
  async loadRegistry(): Promise<PluginManifest[]> {
    try {
      const response = await fetch('/plugins.json')
      return await response.json()
    } catch (error) {
      console.error('Failed to load plugin registry:', error)
      return []
    }
  }

  /**
   * Install a plugin
   */
  async installPlugin(manifest: PluginManifest): Promise<void> {
    try {
      // Load plugin in sandboxed iframe
      await pluginLoader.loadPlugin(manifest.url, manifest.id)

      // Set up message listener
      const messageHandler = async (event: MessageEvent) => {
        // Security check
        if (!validatePluginMessage(event, manifest.id)) {
          return
        }

        // Handle registration
        if (event.data.type === 'register-nodes') {
          await this.handlePluginRegistration(event.data as PluginRegistration, manifest.id)
        }
      }

      window.addEventListener('message', messageHandler)

      // Store plugin manifest
      this.installedPlugins.set(manifest.id, manifest)

      // Store in database
      await db.settings.put({
        key: `plugin-${manifest.id}`,
        value: JSON.stringify(manifest)
      })
    } catch (error) {
      console.error(`Failed to install plugin ${manifest.id}:`, error)
      throw error
    }
  }

  /**
   * Handle plugin node registration
   */
  private async handlePluginRegistration(
    registration: PluginRegistration,
    pluginId: string
  ): Promise<void> {
    // Register nodes
    for (const nodeDef of registration.nodes) {
      const nodeType = nodeDef.type
      
      // Create proxy node class
      class PluginNode extends LiteGraph.LGraphNode {
        static title = nodeDef.title
        static type = nodeType

        inputs = nodeDef.inputs || []
        outputs = nodeDef.outputs || []
        properties = nodeDef.properties || {}

        async onExecute(): Promise<void> {
          // Proxy execution to worker
          // The actual WASM will be executed in worker
          console.log('Executing plugin node:', nodeType)
        }
      }

      LiteGraph.registerNodeType(nodeType, PluginNode as any)
      this.registeredNodes.add(nodeType)
    }

    // Download and store WASM files
    if (registration.wasm) {
      for (const [name, url] of Object.entries(registration.wasm)) {
        try {
          const response = await fetch(url)
          const wasmBuffer = await response.arrayBuffer()
          
          // Store in IndexedDB
          await db.imageCache.put({
            hash: `plugin-${pluginId}-${name}`,
            blob: new Blob([wasmBuffer]),
            timestamp: Date.now()
          })
        } catch (error) {
          console.error(`Failed to download WASM ${name}:`, error)
        }
      }
    }
  }

  /**
   * Uninstall a plugin
   */
  async uninstallPlugin(pluginId: string): Promise<void> {
    pluginLoader.unloadPlugin(pluginId)
    this.installedPlugins.delete(pluginId)
    
    // Remove from database
    await db.settings.delete(`plugin-${pluginId}`)
  }

  /**
   * Get installed plugins
   */
  getInstalledPlugins(): PluginManifest[] {
    return Array.from(this.installedPlugins.values())
  }
}

export const pluginRegistry = new PluginRegistry()

