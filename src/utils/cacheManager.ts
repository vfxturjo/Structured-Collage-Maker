import { db } from '@/db'
import type { LGraphNode } from '@comfyorg/litegraph'

/**
 * Calculate a hash for a node's output based on:
 * - Node type/function name
 * - Parameter values (from widgets)
 * - Hashes of input nodes
 */
export async function calculateNodeHash(
  node: LGraphNode,
  inputHashes: string[] = []
): Promise<string> {
  const nodeData = {
    type: node.type,
    properties: (node as any).properties || {},
    inputHashes: inputHashes.sort() // Sort for consistent hashing
  }

  const dataString = JSON.stringify(nodeData)
  
  // Simple hash function (can be replaced with crypto.subtle for better hashing)
  let hash = 0
  for (let i = 0; i < dataString.length; i++) {
    const char = dataString.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  
  return `node-${Math.abs(hash).toString(36)}`
}

/**
 * Get cached output for a node hash
 */
export async function getCachedOutput(hash: string): Promise<Blob | null> {
  try {
    const cached = await db.imageCache.get(hash)
    if (cached && cached.timestamp > Date.now() - 86400000) { // 24 hour expiry
      return cached.blob
    }
    return null
  } catch (error) {
    console.error('Error getting cached output:', error)
    return null
  }
}

/**
 * Cache a node's output
 */
export async function cacheOutput(hash: string, blob: Blob): Promise<void> {
  try {
    await db.imageCache.put({
      hash,
      blob,
      timestamp: Date.now()
    })
  } catch (error) {
    console.error('Error caching output:', error)
  }
}

/**
 * Clear expired cache entries
 */
export async function clearExpiredCache(): Promise<void> {
  const expiryTime = Date.now() - 86400000 // 24 hours
  try {
    await db.imageCache
      .where('timestamp')
      .below(expiryTime)
      .delete()
  } catch (error) {
    console.error('Error clearing expired cache:', error)
  }
}

