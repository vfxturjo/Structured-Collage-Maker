import { LiteGraph } from '@comfyorg/litegraph'

export class SaveImageNode {
  static title = 'Save Image'
  static type = 'Output/SaveImage'

  static register(): void {
    class SaveImage extends LiteGraph.LGraphNode {
      static title = SaveImageNode.title
      static type = SaveImageNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any

      properties: { filename: string; format: string } = {
        filename: 'output',
        format: 'png'
      }

      onExecute(): void {
        const imageData = this.getInputData(0)
        if (!imageData) return

        // Convert to blob if needed
        let blob: Blob
        if (imageData instanceof Blob) {
          blob = imageData
        } else if (imageData instanceof ArrayBuffer) {
          blob = new Blob([imageData])
        } else {
          return
        }

        // Trigger download
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${this.properties.filename}.${this.properties.format}`
        a.click()
        URL.revokeObjectURL(url)
      }

      onAdded(): void {
        this.addWidget('text', 'Filename', this.properties.filename, (value: string) => {
          this.properties.filename = value
        })

        this.addWidget('combo', 'Format', this.properties.format, (value: string) => {
          this.properties.format = value
        }, {
          values: ['png', 'jpeg', 'webp']
        })

        this.addWidget('button', 'Save', '', () => {
          this.onExecute()
        })
      }
    }

    LiteGraph.registerNodeType(SaveImageNode.type, SaveImage as any)
  }
}

