/**
 * Plugin Security - Validates and sanitizes plugin messages
 */

/**
 * Validate that a message event is from a trusted plugin iframe
 */
export function validatePluginMessage(event: MessageEvent, _expectedPluginId: string): boolean {
  // Check origin (should match plugin URL)
  // In production, this should be more strict
  if (!event.origin || event.origin === 'null') {
    return false
  }

  // Check message structure
  if (!event.data || typeof event.data !== 'object') {
    return false
  }

  // Validate registration message
  if (event.data.type === 'register-nodes') {
    return validateRegistrationMessage(event.data)
  }

  return false
}

/**
 * Validate plugin registration message structure
 */
function validateRegistrationMessage(data: any): boolean {
  if (!Array.isArray(data.nodes)) {
    return false
  }

  // Validate each node definition
  for (const node of data.nodes) {
    if (!node.type || !node.title) {
      return false
    }

    // Ensure type is a string and doesn't contain dangerous characters
    if (typeof node.type !== 'string' || /[<>"']/.test(node.type)) {
      return false
    }
  }

  // Validate WASM URLs if present
  if (data.wasm) {
    if (typeof data.wasm !== 'object') {
      return false
    }

    for (const url of Object.values(data.wasm)) {
      if (typeof url !== 'string') {
        return false
      }
      // Basic URL validation
      try {
        new URL(url as string)
      } catch {
        return false
      }
    }
  }

  return true
}

/**
 * Sanitize plugin node type name
 */
export function sanitizeNodeType(type: string): string {
  // Remove dangerous characters
  return type.replace(/[<>"']/g, '')
}

