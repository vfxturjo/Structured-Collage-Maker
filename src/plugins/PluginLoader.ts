/**
 * Plugin Loader - Manages sandboxed iframe loading for plugins
 */
export class PluginLoader {
  private iframes: Map<string, HTMLIFrameElement> = new Map()

  /**
   * Load a plugin in a sandboxed iframe
   */
  async loadPlugin(pluginUrl: string, pluginId: string): Promise<HTMLIFrameElement> {
    // Check if already loaded
    if (this.iframes.has(pluginId)) {
      return this.iframes.get(pluginId)!
    }

    // Create sandboxed iframe
    const iframe = document.createElement('iframe')
    iframe.src = pluginUrl
    iframe.sandbox.add('allow-scripts') // Only allow scripts, nothing else
    iframe.style.display = 'none'
    iframe.style.width = '0'
    iframe.style.height = '0'
    
    document.body.appendChild(iframe)
    this.iframes.set(pluginId, iframe)

    // Wait for iframe to load
    return new Promise((resolve, reject) => {
      iframe.onload = () => resolve(iframe)
      iframe.onerror = reject
      
      // Timeout after 10 seconds
      setTimeout(() => reject(new Error('Plugin load timeout')), 10000)
    })
  }

  /**
   * Unload a plugin
   */
  unloadPlugin(pluginId: string): void {
    const iframe = this.iframes.get(pluginId)
    if (iframe) {
      iframe.remove()
      this.iframes.delete(pluginId)
    }
  }

  /**
   * Get plugin iframe
   */
  getPluginIframe(pluginId: string): HTMLIFrameElement | undefined {
    return this.iframes.get(pluginId)
  }
}

export const pluginLoader = new PluginLoader()

