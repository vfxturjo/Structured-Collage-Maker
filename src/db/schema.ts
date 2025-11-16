export interface Workflow {
  id?: number
  name: string
  graphData: string // JSON string
  lastModified: number
  thumbnail?: Blob
}

export interface ImageCache {
  hash: string
  blob: Blob
  timestamp: number
}

export interface Setting {
  key: string
  value: string
}

