import { LiteGraph } from '@comfyorg/litegraph'

export class SepiaNode {
  static title = 'Sepia'
  static type = 'Filter/Sepia'

  static register(): void {
    class Sepia extends LiteGraph.LGraphNode {
      static title = SepiaNode.title
      static type = SepiaNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any
      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      async onExecute(): Promise<void> {
        const imageData = this.getInputData(0)
        if (!imageData) return

        // Will be processed in worker with Photon.js
        this.setOutputData(0, imageData)
      }
    }

    LiteGraph.registerNodeType(SepiaNode.type, Sepia as any)
  }
}

