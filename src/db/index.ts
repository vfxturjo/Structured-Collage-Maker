import Dexie, { Table } from 'dexie'
import type { Workflow, ImageCache, Setting } from './schema'

export class ImageProcessorDB extends Dexie {
  workflows!: Table<Workflow, number>
  imageCache!: Table<ImageCache, string>
  settings!: Table<Setting, string>

  constructor() {
    super('ImageProcessorDB')
    
    this.version(1).stores({
      workflows: '++id, name, lastModified',
      imageCache: 'hash, timestamp',
      settings: 'key'
    })
  }
}

export const db = new ImageProcessorDB()

