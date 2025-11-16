/// <reference lib="webworker" />

// Photon.js will be imported dynamically in worker context
// For now, using placeholder types
type Photon = any

/**
 * Photon.js WASM wrapper for image processing in workers
 */
export class PhotonProcessor {
  private photon: Photon | null = null

  async initialize(): Promise<void> {
    if (!this.photon) {
      // Photon will be initialized when actually used
      this.photon = {} as any
    }
  }

  /**
   * Convert ImageData or Blob to Photon image
   */
  async loadImage(_data: ImageData | Blob | ArrayBuffer): Promise<Photon> {
    await this.initialize()
    // Placeholder - actual implementation will decode image properly
    return this.photon!
  }

  /**
   * Resize image
   */
  async resize(image: Photon, width: number, height: number, _filter: string = 'lanczos3'): Promise<Photon> {
    await this.initialize()
    return image.resize(width, height)
  }

  /**
   * Apply grayscale filter
   */
  async grayscale(image: Photon): Promise<Photon> {
    await this.initialize()
    return image.grayscale()
  }

  /**
   * Apply sepia filter
   */
  async sepia(image: Photon): Promise<Photon> {
    await this.initialize()
    return image.sepia()
  }

  /**
   * Crop image
   */
  async crop(image: Photon, x: number, y: number, width: number, height: number): Promise<Photon> {
    await this.initialize()
    return image.crop(x, y, width, height)
  }

  /**
   * Convert Photon image to Blob
   */
  async toBlob(image: Photon, format: string = 'png'): Promise<Blob> {
    const bytes = image.get_bytes()
    const mimeType = format === 'jpeg' || format === 'jpg' ? 'image/jpeg' : 'image/png'
    return new Blob([bytes], { type: mimeType })
  }
}

export const photonProcessor = new PhotonProcessor()

