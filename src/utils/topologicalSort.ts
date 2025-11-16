import type { LGraph } from '@comfyorg/litegraph'

/**
 * Computes the execution order of nodes in a graph using topological sort.
 * Uses LiteGraph's built-in computeExecutionOrder method.
 */
export function computeExecutionOrder(graph: LGraph): number[] {
  // LiteGraph's computeExecutionOrder populates _nodes_in_order
  graph.computeExecutionOrder(false)
  
  // Access the internal execution order array
  const nodesInOrder = (graph as any)._nodes_in_order as number[] | undefined
  
  if (!nodesInOrder || nodesInOrder.length === 0) {
    return []
  }
  
  return nodesInOrder
}

/**
 * Validates that the graph is a DAG (Directed Acyclic Graph)
 */
export function validateDAG(graph: LGraph): boolean {
  try {
    graph.computeExecutionOrder(false)
    return true
  } catch (error) {
    console.error('Graph contains cycles:', error)
    return false
  }
}

