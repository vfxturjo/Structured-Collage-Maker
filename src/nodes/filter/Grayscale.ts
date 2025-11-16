import { LiteGraph } from '@comfyorg/litegraph'

export class GrayscaleNode {
  static title = 'Grayscale'
  static type = 'Filter/Grayscale'

  static register(): void {
    class Grayscale extends LiteGraph.LGraphNode {
      static title = GrayscaleNode.title
      static type = GrayscaleNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any
      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      async onExecute(): Promise<void> {
        const imageData = this.getInputData(0)
        if (!imageData) return

        // Will be processed in worker with Photon.js
        this.setOutputData(0, imageData)
      }
    }

    LiteGraph.registerNodeType(GrayscaleNode.type, Grayscale as any)
  }
}

