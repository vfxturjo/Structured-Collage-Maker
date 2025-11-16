import { LiteGraph } from '@comfyorg/litegraph'

export class ContrastNode {
  static title = 'Contrast'
  static type = 'Advanced/Contrast'

  static register(): void {
    class Contrast extends LiteGraph.LGraphNode {
      static title = ContrastNode.title
      static type = ContrastNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any
      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      properties: { contrast: number } = {
        contrast: 0
      }

      async onExecute(): Promise<void> {
        const imageData = this.getInputData(0)
        if (!imageData) return

        // Will use WebGPU compute shader for processing
        this.setOutputData(0, imageData)
      }

      onAdded(): void {
        this.addWidget('number', 'Contrast', this.properties.contrast, (value: number) => {
          this.properties.contrast = value
        }, {
          min: -100,
          max: 100,
          step: 1
        })
      }
    }

    LiteGraph.registerNodeType(ContrastNode.type, Contrast as any)
  }
}

