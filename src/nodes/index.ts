import type { LGraphNode } from '@comfyorg/litegraph'

// Register all node types
import { LoadImageNode } from './input/LoadImage'
import { SaveImageNode } from './output/SaveImage'
import { PreviewImageNode } from './output/PreviewImage'
import { ResizeNode } from './transform/Resize'
import { CropNode } from './transform/Crop'
import { GrayscaleNode } from './filter/Grayscale'
import { SepiaNode } from './filter/Sepia'
import { ImageGridNode } from './util/ImageGrid'
import { BrightnessNode } from './advanced/Brightness'
import { ContrastNode } from './advanced/Contrast'
import { BlurNode } from './advanced/Blur'

// Node registry - will be populated as nodes are created
export const nodeRegistry: Map<string, typeof LGraphNode> = new Map()

export function registerNodeType(type: string, nodeClass: typeof LGraphNode): void {
  nodeRegistry.set(type, nodeClass)
}

export function getNodeTypes(): string[] {
  return Array.from(nodeRegistry.keys())
}

export function getNodeTypesByCategory(): Record<string, string[]> {
  const categories: Record<string, string[]> = {}
  
  nodeRegistry.forEach((_, type) => {
    const [category] = type.split('/')
    if (!categories[category]) {
      categories[category] = []
    }
    categories[category].push(type)
  })
  
  return categories
}

// Initialize all nodes
export function initializeNodes(): void {
  LoadImageNode.register()
  SaveImageNode.register()
  PreviewImageNode.register()
  ResizeNode.register()
  CropNode.register()
  GrayscaleNode.register()
  SepiaNode.register()
  ImageGridNode.register()
  BrightnessNode.register()
  ContrastNode.register()
  BlurNode.register()
}
