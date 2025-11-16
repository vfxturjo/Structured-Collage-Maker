import type { LGraphNode, LGraph } from '@comfyorg/litegraph'
import { markNodeDirty, markNodeOutdated } from './nodeState'

/**
 * Push-based invalidation: When a user changes a node parameter,
 * mark the node as Dirty and propagate "Outdated" to all descendants
 */
export function invalidateNode(node: LGraphNode, graph: LGraph): void {
  // Mark this node as dirty
  markNodeDirty(node)

  // Find all descendant nodes (nodes that receive output from this node)
  const descendants = findDescendants(node, graph)

  // Mark all descendants as "outdated" (check state)
  descendants.forEach(descendant => {
    markNodeOutdated(descendant)
  })
}

/**
 * Find all nodes that depend on this node's output
 */
function findDescendants(node: LGraphNode, graph: LGraph): LGraphNode[] {
  const descendants: LGraphNode[] = []
  const visited = new Set<number>()

  function traverse(currentNode: LGraphNode) {
    const nodeId = typeof currentNode.id === 'number' ? currentNode.id : parseInt(String(currentNode.id))
    if (visited.has(nodeId)) return
    visited.add(nodeId)

    // Find all links that originate from this node
    const links = (graph as any)._links
    if (links) {
      links.forEach((link: any) => {
        if (link.origin_id === currentNode.id) {
          const targetId = link.target_id
          const targetNode = typeof targetId === 'number' 
            ? graph.getNodeById(targetId)
            : graph.getNodeById(parseInt(targetId))
          if (targetNode && !descendants.includes(targetNode)) {
            descendants.push(targetNode)
            traverse(targetNode) // Recursively find descendants
          }
        }
      })
    }
  }

  traverse(node)
  return descendants
}

