import type { LGraphNode } from '@comfyorg/litegraph'

export interface NodeExecutionContext {
  node: LGraphNode
  inputs: any[]
  parameters: Record<string, any>
}

export interface NodeExecutionResult {
  output: any
  error?: string
}

/**
 * Base node execution logic
 * This will be extended by specific node types in Phase 5
 */
export async function executeNode(context: NodeExecutionContext): Promise<NodeExecutionResult> {
  const { node, inputs, parameters } = context

  try {
    // Call the node's onExecute method if it exists
    if (typeof (node as any).onExecute === 'function') {
      const result = await (node as any).onExecute(inputs, parameters)
      return { output: result }
    }

    // Default: pass through first input
    return { output: inputs[0] || null }
  } catch (error) {
    return {
      output: null,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

