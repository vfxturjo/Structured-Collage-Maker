import { LiteGraph } from '@comfyorg/litegraph'

export class ResizeNode {
  static title = 'Resize'
  static type = 'Transform/Resize'

  static register(): void {
    class Resize extends LiteGraph.LGraphNode {
      static title = ResizeNode.title
      static type = ResizeNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any
      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      properties: { width: number; height: number; filter: string } = {
        width: 512,
        height: 512,
        filter: 'lanczos3'
      }

      async onExecute(): Promise<void> {
        const imageData = this.getInputData(0)
        if (!imageData) return

        // This will be processed in worker - placeholder for now
        // Actual implementation will use Photon.js in worker
        this.setOutputData(0, imageData)
      }

      onAdded(): void {
        this.addWidget('number', 'Width', this.properties.width, (value: number) => {
          this.properties.width = value
        })

        this.addWidget('number', 'Height', this.properties.height, (value: number) => {
          this.properties.height = value
        })

        this.addWidget('combo', 'Filter', this.properties.filter, (value: string) => {
          this.properties.filter = value
        }, {
          values: ['nearest', 'lanczos3', 'linear']
        })
      }
    }

    LiteGraph.registerNodeType(ResizeNode.type, Resize as any)
  }
}

