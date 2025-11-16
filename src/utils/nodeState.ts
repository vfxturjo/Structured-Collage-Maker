import type { LGraphNode } from '@comfyorg/litegraph'

export type NodeState = 'clean' | 'dirty' | 'check'

/**
 * Node state management
 * - Clean: Node's parameters and inputs are unchanged, cached output is valid
 * - Dirty: Node's own parameters (widgets) have been changed by the user
 * - Check (Outdated): Node itself hasn't changed, but upstream parent is Dirty or Check
 */

const NODE_STATE_KEY = Symbol('nodeState')
const NODE_HASH_KEY = Symbol('nodeHash')

export function getNodeState(node: LGraphNode): NodeState {
  return (node as any)[NODE_STATE_KEY] || 'clean'
}

export function setNodeState(node: LGraphNode, state: NodeState): void {
  (node as any)[NODE_STATE_KEY] = state
}

export function getNodeHash(node: LGraphNode): string | null {
  return (node as any)[NODE_HASH_KEY] || null
}

export function setNodeHash(node: LGraphNode, hash: string): void {
  (node as any)[NODE_HASH_KEY] = hash
}

export function markNodeDirty(node: LGraphNode): void {
  setNodeState(node, 'dirty')
}

export function markNodeClean(node: LGraphNode): void {
  setNodeState(node, 'clean')
}

export function markNodeOutdated(node: LGraphNode): void {
  setNodeState(node, 'check')
}

