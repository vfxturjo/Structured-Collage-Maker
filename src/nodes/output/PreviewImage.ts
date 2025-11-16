import { LiteGraph } from '@comfyorg/litegraph'

export class PreviewImageNode {
  static title = 'Preview Image'
  static type = 'Output/PreviewImage'

  static register(): void {
    class PreviewImage extends LiteGraph.LGraphNode {
      static title = PreviewImageNode.title
      static type = PreviewImageNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any

      private canvas: HTMLCanvasElement | null = null

      onExecute(): void {
        const imageData = this.getInputData(0)
        if (!imageData || !this.canvas) return

        const ctx = this.canvas.getContext('2d')
        if (!ctx) return

        // Handle different input types
        if (imageData instanceof Blob) {
          const img = new Image()
          img.onload = () => {
            this.canvas!.width = img.width
            this.canvas!.height = img.height
            ctx.drawImage(img, 0, 0)
          }
          img.src = URL.createObjectURL(imageData)
        } else if (imageData instanceof ImageData) {
          this.canvas.width = imageData.width
          this.canvas.height = imageData.height
          ctx.putImageData(imageData, 0, 0)
        }
      }

      onAdded(): void {
        this.canvas = document.createElement('canvas')
        this.canvas.width = 200
        this.canvas.height = 200
        this.canvas.style.width = '100%'
        this.canvas.style.height = 'auto'
        this.canvas.style.border = '1px solid #ccc'

        this.addCustomWidget(this.canvas as any)
      }

      onRemoved(): void {
        if (this.canvas) {
          this.canvas.remove()
          this.canvas = null
        }
      }
    }

    LiteGraph.registerNodeType(PreviewImageNode.type, PreviewImage as any)
  }
}

