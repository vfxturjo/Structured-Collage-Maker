import type { LGraphNode } from '@comfyorg/litegraph'
import { invalidateNode } from '@/utils/invalidation'
import type { LGraph } from '@comfyorg/litegraph'

/**
 * Base node class with state tracking and invalidation
 * All custom nodes should extend this or use its patterns
 */
export class BaseNode {
  // This is a mixin pattern - nodes should implement onPropertyChanged
  // and call invalidateNode when properties change
}

/**
 * Helper function to add invalidation to any node
 */
export function addInvalidationToNode(node: LGraphNode, graph: LGraph): void {
  const originalOnPropertyChanged = (node as any).onPropertyChanged
  
  ;(node as any).onPropertyChanged = function(name: string, value: any, prevValue: any): boolean {
    // Call original if it exists
    let result = true
    if (originalOnPropertyChanged) {
      result = originalOnPropertyChanged.call(this, name, value, prevValue)
    }

    // Trigger invalidation
    invalidateNode(node, graph)
    
    return result
  }
}

