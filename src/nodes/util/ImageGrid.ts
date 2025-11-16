import { LiteGraph } from '@comfyorg/litegraph'

export class ImageGridNode {
  static title = 'Image Grid'
  static type = 'Util/ImageGrid'

  static register(): void {
    class ImageGrid extends LiteGraph.LGraphNode {
      static title = ImageGridNode.title
      static type = ImageGridNode.type

      inputs = [{ name: 'images', type: 'IMAGE' }] as any
      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      properties: { columns: number; spacing: number } = {
        columns: 3,
        spacing: 10
      }

      async onExecute(): Promise<void> {
        const imagesData = this.getInputData(0)
        if (!imagesData) return

        // Convert single image to array if needed
        const images = Array.isArray(imagesData) ? imagesData : [imagesData]

        // Create canvas for grid
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const cols = this.properties.columns
        const rows = Math.ceil(images.length / cols)
        const spacing = this.properties.spacing

        // Calculate cell size (use first image as reference)
        let cellWidth = 100
        let cellHeight = 100

        // Load first image to get dimensions
        if (images[0] instanceof Blob) {
          const img = await this.loadImageHelper(images[0])
          cellWidth = img.width
          cellHeight = img.height
        }

        canvas.width = cols * (cellWidth + spacing) - spacing
        canvas.height = rows * (cellHeight + spacing) - spacing

        // Draw images in grid
        for (let i = 0; i < images.length; i++) {
          const col = i % cols
          const row = Math.floor(i / cols)
          const x = col * (cellWidth + spacing)
          const y = row * (cellHeight + spacing)

          if (images[i] instanceof Blob) {
            const img = await this.loadImageHelper(images[i])
            ctx.drawImage(img, x, y, cellWidth, cellHeight)
          }
        }

        // Convert canvas to blob
        canvas.toBlob((blob) => {
          if (blob) {
            this.setOutputData(0, blob as any)
          }
        })
      }

      private loadImageHelper(blob: Blob): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
          const img = new Image()
          img.onload = () => resolve(img)
          img.onerror = reject
          img.src = URL.createObjectURL(blob)
        })
      }

      onAdded(): void {
        this.addWidget('number', 'Columns', this.properties.columns, (value: number) => {
          this.properties.columns = value
        })

        this.addWidget('number', 'Spacing', this.properties.spacing, (value: number) => {
          this.properties.spacing = value
        })
      }
    }

    LiteGraph.registerNodeType(ImageGridNode.type, ImageGrid as any)
  }
}

