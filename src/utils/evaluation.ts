import type { LGraphNode, LGraph } from '@comfyorg/litegraph'
import { getNodeState, markNodeClean, getNodeHash, setNodeHash } from './nodeState'
import { getCachedOutput, cacheOutput, calculateNodeHash } from './cacheManager'

/**
 * Pull-based evaluation: Recursively check if a node needs to be updated
 * Returns the node's output hash if available, or null if execution is needed
 */
export async function updateIfNecessary(
  node: LGraphNode,
  graph: LGraph
): Promise<string | null> {
  const state = getNodeState(node)

  // If node is clean, return its cached hash
  if (state === 'clean') {
    const hash = getNodeHash(node)
    if (hash) {
      const cached = await getCachedOutput(hash)
      if (cached) {
        return hash
      }
    }
  }

  // If node is dirty or outdated, check inputs first
  if (state === 'dirty' || state === 'check') {
    // Collect input hashes from parent nodes
    const inputHashes: string[] = []

    if (node.inputs) {
      for (const input of node.inputs) {
        const link = (input as any).link
        if (link && link.origin_id) {
          const parentNode = graph.getNodeById(link.origin_id)
          if (parentNode) {
            const parentHash = await updateIfNecessary(parentNode, graph)
            if (parentHash) {
              inputHashes.push(parentHash)
            }
          }
        }
      }
    }

    // Calculate this node's hash
    const nodeHash = await calculateNodeHash(node, inputHashes)
    const cached = await getCachedOutput(nodeHash)

    if (cached && state === 'check') {
      // If we have a cache hit and node is just outdated (not dirty),
      // we can use the cached result
      setNodeHash(node, nodeHash)
      markNodeClean(node)
      return nodeHash
    }

    // Node needs to be executed (will be handled by execution engine)
    // Return null to indicate execution is needed
    return null
  }

  return null
}

/**
 * Mark a node's output as cached after execution
 */
export async function markNodeExecuted(
  node: LGraphNode,
  output: Blob,
  inputHashes: string[] = []
): Promise<string> {
  const hash = await calculateNodeHash(node, inputHashes)
  await cacheOutput(hash, output)
  setNodeHash(node, hash)
  markNodeClean(node)
  return hash
}

