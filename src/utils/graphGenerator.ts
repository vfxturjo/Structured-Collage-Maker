// Graph generator for Simple UI

export interface SimpleUIInputs {
  files: File[]
  filter: string
  resizeWidth: number | null
  resizeHeight: number | null
  outputFormat: string
}

/**
 * Generate a workflow graph JSON from Simple UI inputs
 */
export function generateGraphFromSimpleUI(inputs: SimpleUIInputs): any {
  const nodes: any[] = []
  const links: any[] = []
  let nodeId = 1

  // Create LoadImage nodes for each file
  const loadImageNodes: number[] = []
  inputs.files.forEach((_, index) => {
    const node = {
      id: nodeId++,
      type: 'Input/LoadImage',
      pos: [100, 100 + index * 150],
      size: [200, 100],
      flags: {},
      order: 0,
      mode: 0,
      outputs: [
        {
          name: 'image',
          type: 'IMAGE',
          links: [],
          slot_index: 0
        }
      ],
      properties: {
        file: null // Files will be set separately
      }
    }
    loadImageNodes.push(node.id)
    nodes.push(node)
  })

  let lastNodeIds = loadImageNodes

  // Add filter node if selected
  if (inputs.filter) {
    const filterNode = {
      id: nodeId++,
      type: `Filter/${inputs.filter.charAt(0).toUpperCase() + inputs.filter.slice(1)}`,
      pos: [350, 100],
      size: [200, 100],
      flags: {},
      order: 0,
      mode: 0,
      inputs: [
        {
          name: 'image',
          type: 'IMAGE',
          link: null
        }
      ],
      outputs: [
        {
          name: 'image',
          type: 'IMAGE',
          links: [],
          slot_index: 0
        }
      ],
      properties: {}
    }

    // Connect all load nodes to filter
    lastNodeIds.forEach(loadId => {
      links.push({
        id: nodeId++,
        origin_id: loadId,
        origin_slot: 0,
        target_id: filterNode.id,
        target_slot: 0,
        type: 0
      })
    })

    nodes.push(filterNode)
    lastNodeIds = [filterNode.id]
  }

  // Add resize node if dimensions specified
  if (inputs.resizeWidth && inputs.resizeHeight) {
    const resizeNode = {
      id: nodeId++,
      type: 'Transform/Resize',
      pos: [600, 100],
      size: [200, 150],
      flags: {},
      order: 0,
      mode: 0,
      inputs: [
        {
          name: 'image',
          type: 'IMAGE',
          link: null
        }
      ],
      outputs: [
        {
          name: 'image',
          type: 'IMAGE',
          links: [],
          slot_index: 0
        }
      ],
      properties: {
        width: inputs.resizeWidth,
        height: inputs.resizeHeight,
        filter: 'lanczos3'
      }
    }

    // Connect to last nodes
    lastNodeIds.forEach(lastId => {
      links.push({
        id: nodeId++,
        origin_id: lastId,
        origin_slot: 0,
        target_id: resizeNode.id,
        target_slot: 0,
        type: 0
      })
    })

    nodes.push(resizeNode)
    lastNodeIds = [resizeNode.id]
  }

  // Add SaveImage node
  const saveNode = {
    id: nodeId++,
    type: 'Output/SaveImage',
    pos: [850, 100],
    size: [200, 150],
    flags: {},
    order: 0,
    mode: 0,
    inputs: [
      {
        name: 'image',
        type: 'IMAGE',
        link: null
      }
    ],
    outputs: [],
    properties: {
      filename: 'output',
      format: inputs.outputFormat
    }
  }

  // Connect to last nodes
  lastNodeIds.forEach(lastId => {
    links.push({
      id: nodeId++,
      origin_id: lastId,
      origin_slot: 0,
      target_id: saveNode.id,
      target_slot: 0,
      type: 0
    })
  })

  nodes.push(saveNode)

  return {
    last_node_id: nodeId,
    last_link_id: nodeId,
    nodes,
    links,
    groups: [],
    config: {},
    extra: {},
    version: 0.4
  }
}

