# Plugin Development Guide

## Overview

Plugins extend the Batch Image Processor with custom nodes and WASM-based image processing functions. Plugins are loaded in sandboxed iframes for security.

## Plugin Structure

A plugin consists of:
1. A `plugin.html` file that runs in a sandboxed iframe
2. Optional WASM files for image processing
3. A manifest entry in `plugins.json`

## Creating a Plugin

### 1. Create plugin.html

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Plugin</title>
</head>
<body>
  <script>
    // Register nodes via postMessage
    window.parent.postMessage({
      type: 'register-nodes',
      nodes: [
        {
          type: 'MyPlugin/CustomFilter',
          title: 'Custom Filter',
          inputs: [{ name: 'image', type: 'IMAGE' }],
          outputs: [{ name: 'image', type: 'IMAGE' }],
          properties: {}
        }
      ],
      wasm: {
        custom_filter: 'https://example.com/custom_filter.wasm'
      }
    }, '*');
  </script>
</body>
</html>
```

### 2. Add to plugins.json

```json
{
  "id": "my-plugin",
  "name": "My Plugin",
  "description": "Custom image processing",
  "version": "1.0.0",
  "url": "https://example.com/plugin.html",
  "author": "Your Name"
}
```

## Security

- Plugins run in sandboxed iframes with `sandbox="allow-scripts"`
- All communication is via `postMessage()`
- WASM files are executed in isolated workers
- No access to main application context

## WASM Functions

WASM functions should:
- Accept ArrayBuffer as input
- Return ArrayBuffer as output
- Be compiled for WebAssembly target

