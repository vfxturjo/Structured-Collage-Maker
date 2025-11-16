import { LiteGraph } from '@comfyorg/litegraph'

export class BlurNode {
  static title = 'Blur'
  static type = 'Advanced/Blur'

  static register(): void {
    class Blur extends LiteGraph.LGraphNode {
      static title = BlurNode.title
      static type = BlurNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any
      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      properties: { radius: number } = {
        radius: 5
      }

      async onExecute(): Promise<void> {
        const imageData = this.getInputData(0)
        if (!imageData) return

        // Will use Photon.js or WebGPU for blur processing
        this.setOutputData(0, imageData)
      }

      onAdded(): void {
        this.addWidget('number', 'Radius', this.properties.radius, (value: number) => {
          this.properties.radius = value
        }, {
          min: 1,
          max: 50,
          step: 1
        })
      }
    }

    LiteGraph.registerNodeType(BlurNode.type, Blur as any)
  }
}

