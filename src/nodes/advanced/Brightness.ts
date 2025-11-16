import { LiteGraph } from '@comfyorg/litegraph'

export class BrightnessNode {
  static title = 'Brightness'
  static type = 'Advanced/Brightness'

  static register(): void {
    class Brightness extends LiteGraph.LGraphNode {
      static title = BrightnessNode.title
      static type = BrightnessNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any
      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      properties: { brightness: number } = {
        brightness: 0
      }

      async onExecute(): Promise<void> {
        const imageData = this.getInputData(0)
        if (!imageData) return

        // Will use WebGPU compute shader for processing
        this.setOutputData(0, imageData)
      }

      onAdded(): void {
        this.addWidget('number', 'Brightness', this.properties.brightness, (value: number) => {
          this.properties.brightness = value
        }, {
          min: -100,
          max: 100,
          step: 1
        })
      }
    }

    LiteGraph.registerNodeType(BrightnessNode.type, Brightness as any)
  }
}

