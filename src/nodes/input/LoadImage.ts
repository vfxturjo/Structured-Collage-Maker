import { LiteGraph } from '@comfyorg/litegraph'

export class LoadImageNode {
  static title = 'Load Image'
  static type = 'Input/LoadImage'

  static register(): void {
    class LoadImage extends LiteGraph.LGraphNode {
      static title = LoadImageNode.title
      static type = LoadImageNode.type

      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      properties: any = {
        file: null
      }

      onExecute(): void {
        // File will be loaded via widget
        if (this.properties.file) {
          this.setOutputData(0, this.properties.file as any)
        }
      }

      onAdded(): void {
        this.addWidget('button', 'Load Image', '', () => {
          const input = document.createElement('input')
          input.type = 'file'
          input.accept = 'image/*'
          input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0]
            if (file) {
              this.properties.file = file as any
              this.setOutputData(0, file as any)
              this.setDirtyCanvas(true)
            }
          }
          input.click()
        })
      }
    }

    LiteGraph.registerNodeType(LoadImageNode.type, LoadImage as any)
  }
}

