import { LiteGraph } from '@comfyorg/litegraph'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'

export class CropNode {
  static title = 'Crop'
  static type = 'Transform/Crop'

  static register(): void {
    class Crop extends LiteGraph.LGraphNode {
      static title = CropNode.title
      static type = CropNode.type

      inputs = [{ name: 'image', type: 'IMAGE' }] as any
      outputs = [{ name: 'image', type: 'IMAGE' }] as any

      properties: { x: number; y: number; width: number; height: number } = {
        x: 0,
        y: 0,
        width: 100,
        height: 100
      }

      private cropper: Cropper | null = null

      onExecute(): void {
        const imageData = this.getInputData(0)
        if (!imageData) return

        // Crop will be applied using properties
        // For now, pass through (actual cropping in worker)
        this.setOutputData(0, imageData)
      }

      onAdded(): void {
        this.addWidget('button', 'Select Crop Area', '', () => {
          this.openCropModal()
        })
      }

      openCropModal(): void {
        const imageData = this.getInputData(0)
        if (!imageData) {
          alert('Please connect an image first')
          return
        }

        // Create modal
        const modal = document.createElement('div')
        modal.style.position = 'fixed'
        modal.style.top = '0'
        modal.style.left = '0'
        modal.style.width = '100%'
        modal.style.height = '100%'
        modal.style.backgroundColor = 'rgba(0,0,0,0.8)'
        modal.style.zIndex = '10000'
        modal.style.display = 'flex'
        modal.style.alignItems = 'center'
        modal.style.justifyContent = 'center'

        const img = document.createElement('img')
        img.style.maxWidth = '90%'
        img.style.maxHeight = '90%'

        if (imageData instanceof Blob) {
          img.src = URL.createObjectURL(imageData)
        }

        const closeBtn = document.createElement('button')
        closeBtn.textContent = 'Apply Crop'
        closeBtn.style.position = 'absolute'
        closeBtn.style.top = '20px'
        closeBtn.style.right = '20px'
        closeBtn.style.padding = '10px 20px'

        closeBtn.onclick = () => {
          if (this.cropper) {
            const canvas = this.cropper.getCroppedCanvas()
            canvas.toBlob((blob) => {
            if (blob) {
              this.setOutputData(0, blob as any)
              this.setDirtyCanvas(true)
            }
            })
          }
          modal.remove()
        }

        modal.appendChild(img)
        modal.appendChild(closeBtn)
        document.body.appendChild(modal)

        // Initialize Cropper.js
        this.cropper = new Cropper(img, {
          aspectRatio: NaN,
          viewMode: 1
        })
      }
    }

    LiteGraph.registerNodeType(CropNode.type, Crop as any)
  }
}

