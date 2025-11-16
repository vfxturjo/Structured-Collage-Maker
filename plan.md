# Batch Image Processor: Phased Implementation Plan

This plan breaks down the comprehensive project into 8 sequential phases, each with clear deliverables, dependencies, and verification criteria. Each phase can be assigned to a separate AI agent.

## Phase 0: Project Foundation & Critical Infrastructure

**Status:** Must be completed first (blocks all other phases)

### Objectives

- Initialize Vue 3 + Vite project with TypeScript
- Implement coi-serviceworker (critical for SharedArrayBuffer on GitHub Pages)
- Set up basic project structure and build configuration
- Verify crossOriginIsolated state is enabled

### Deliverables

1. `package.json` with Vue 3, Vite 5, TypeScript dependencies
2. `vite.config.ts` configured for Web Workers and WASM imports
3. `index.html` with coi-serviceworker.js script tag
4. `public/coi-serviceworker.js` file (from coi-serviceworker library)
5. Basic Vue app structure (`src/App.vue`, `src/main.ts`)
6. Verification script to check `window.crossOriginIsolated === true`

### Dependencies

- None (foundation phase)

### Verification Criteria

- [ ] Project builds without errors (`bun run build`)
- [ ] Dev server runs (`bun run dev`)
- [ ] Browser console shows `crossOriginIsolated: true`
- [ ] `SharedArrayBuffer` is available in browser console
- [ ] Service worker registers successfully

### Key Files to Create

- `package.json`
- `vite.config.ts`
- `index.html`
- `public/coi-serviceworker.js`
- `src/main.ts`
- `src/App.vue`
- `tsconfig.json`

---

## Phase 1: Database & UI Framework Setup

**Status:** Depends on Phase 0

### Objectives

- Set up Dexie.js database schema for workflows, cached images, and settings
- Configure Vue Router for Dashboard and Editor pages
- Install and configure shadcn-vue with tweakcn modern-minimal theme
- Create basic layout components (sidebar, main content area)

### Deliverables

1. `src/db/index.ts` - Dexie database instance with tables:

   - `workflows` (id, name, graphData, lastModified, thumbnail)
   - `imageCache` (hash, blob, timestamp)
   - `settings` (key, value)

2. `src/router/index.ts` - Vue Router with routes:

   - `/` - Dashboard
   - `/editor/:id?` - Editor

3. `src/components/layout/AppSidebar.vue` - Navigation sidebar
4. `src/components/layout/AppLayout.vue` - Main layout wrapper
5. shadcn-vue components installed and themed

### Dependencies

- Phase 0 complete

### Verification Criteria

- [ ] Database initializes without errors
- [ ] Can save/retrieve workflow data from IndexedDB
- [ ] Can store/retrieve image Blobs in IndexedDB
- [ ] Router navigation works between Dashboard and Editor
- [ ] UI components render with modern-minimal theme

### Key Files to Create

- `src/db/index.ts`
- `src/db/schema.ts`
- `src/router/index.ts`
- `src/components/layout/AppSidebar.vue`
- `src/components/layout/AppLayout.vue`
- `components.json` (shadcn config)

---

## Phase 2: Node Graph Foundation

**Status:** Depends on Phase 1

### Objectives

- Integrate @comfyorg/litegraph.js into Vue component
- Create basic LGraphCanvas component
- Implement node palette UI (searchable, categorized)
- Set up basic graph serialization/deserialization
- Create top menu bar with Save/Load/Export buttons

### Deliverables

1. `src/components/editor/LGraphCanvas.vue` - Vue wrapper for LiteGraph canvas
2. `src/components/editor/NodePalette.vue` - Searchable node list sidebar
3. `src/components/editor/EditorMenuBar.vue` - Top menu (Save, Load, Export, Run, Queue)
4. `src/stores/graphStore.ts` - Pinia store for graph state management
5. `src/utils/graphSerialization.ts` - Graph save/load utilities
6. Basic node registration system

### Dependencies

- Phase 1 complete

### Verification Criteria

- [ ] LiteGraph canvas renders in Vue component
- [ ] Can create nodes by dragging from palette
- [ ] Can connect nodes with links
- [ ] Graph serializes to JSON correctly
- [ ] Graph loads from JSON correctly
- [ ] Save/Load buttons persist to/from Dexie.js

### Key Files to Create

- `src/components/editor/LGraphCanvas.vue`
- `src/components/editor/NodePalette.vue`
- `src/components/editor/EditorMenuBar.vue`
- `src/stores/graphStore.ts`
- `src/utils/graphSerialization.ts`
- `src/nodes/index.ts` (node registration)

---

## Phase 3: Graph Execution Engine (Core)

**Status:** Depends on Phase 2

### Objectives

- Implement workerpool.js integration
- Create graph execution orchestrator using topological sort
- Build basic node execution framework
- Implement simple execution queue
- Create worker communication protocol

### Deliverables

1. `src/workers/orchestrator.ts` - Main execution orchestrator
2. `src/workers/processor.worker.ts` - Web Worker for processing tasks
3. `src/utils/topologicalSort.ts` - Graph execution order calculation (using `graph.computeExecutionOrder()`)
4. `src/stores/executionStore.ts` - Execution queue and state management
5. `src/utils/nodeExecution.ts` - Base node execution logic
6. Execution progress UI component

### Dependencies

- Phase 2 complete

### Verification Criteria

- [ ] Worker pool initializes correctly
- [ ] Topological sort produces correct execution order
- [ ] Nodes execute in correct dependency order
- [ ] Execution queue manages multiple graphs
- [ ] Worker communication works (postMessage/receive)

### Key Files to Create

- `src/workers/orchestrator.ts`
- `src/workers/processor.worker.ts`
- `src/utils/topologicalSort.ts`
- `src/stores/executionStore.ts`
- `src/utils/nodeExecution.ts`
- `src/components/editor/ExecutionProgress.vue`

---

## Phase 4: Caching & Reactive State System

**Status:** Depends on Phase 3

### Objectives

- Implement hash-based caching system for node outputs
- Build Dirty/Check/Clean state management
- Create push-based invalidation (onPropertyChanged)
- Implement pull-based evaluation (updateIfNecessary pattern)
- Integrate caching with Dexie.js

### Deliverables

1. `src/utils/cacheManager.ts` - Hash calculation and cache lookup
2. `src/utils/nodeState.ts` - Dirty/Check/Clean state management
3. `src/utils/invalidation.ts` - Push-based invalidation on property changes
4. `src/utils/evaluation.ts` - Pull-based recursive evaluation
5. Extended node base class with state tracking
6. Visual indicators for node states (Clean/Dirty/Outdated)

### Dependencies

- Phase 3 complete

### Verification Criteria

- [ ] Node outputs are cached with correct hash keys
- [ ] Changing a widget marks node as Dirty
- [ ] Dirty nodes propagate "Outdated" to descendants
- [ ] Only Dirty/Outdated nodes execute on graph run
- [ ] Cached results are retrieved when hash matches
- [ ] Visual indicators show correct node states

### Key Files to Create

- `src/utils/cacheManager.ts`
- `src/utils/nodeState.ts`
- `src/utils/invalidation.ts`
- `src/utils/evaluation.ts`
- `src/nodes/BaseNode.ts` (extended with state)
- `src/components/editor/NodeStateIndicator.vue`

---

## Phase 5: Core Image Processing Nodes

**Status:** Depends on Phase 4

### Objectives

- Integrate Photon.js WASM library
- Create core input/output nodes (LoadImage, SaveImage, PreviewImage)
- Implement transform nodes (Resize, Crop with Cropper.js)
- Build filter nodes (Grayscale, Sepia)
- Create utility nodes (ImageGrid)

### Deliverables

1. `src/nodes/input/LoadImage.ts` - File input node
2. `src/nodes/output/SaveImage.ts` - File download node
3. `src/nodes/output/PreviewImage.ts` - Canvas preview node
4. `src/nodes/transform/Resize.ts` - Photon.js resize
5. `src/nodes/transform/Crop.ts` - Visual crop with Cropper.js
6. `src/nodes/filter/Grayscale.ts` - Photon.js grayscale
7. `src/nodes/filter/Sepia.ts` - Photon.js sepia
8. `src/nodes/util/ImageGrid.ts` - Grid composition
9. `src/workers/photonProcessor.ts` - Photon.js WASM wrapper in worker

### Dependencies

- Phase 4 complete

### Verification Criteria

- [ ] Photon.js loads and initializes in worker
- [ ] LoadImage reads files and outputs image data
- [ ] Resize node processes images correctly
- [ ] Filters apply correctly (grayscale, sepia)
- [ ] SaveImage triggers file download
- [ ] PreviewImage displays image in node
- [ ] Crop modal works with Cropper.js
- [ ] ImageGrid composites multiple images

### Key Files to Create

- `src/nodes/input/LoadImage.ts`
- `src/nodes/output/SaveImage.ts`
- `src/nodes/output/PreviewImage.ts`
- `src/nodes/transform/Resize.ts`
- `src/nodes/transform/Crop.ts`
- `src/nodes/filter/Grayscale.ts`
- `src/nodes/filter/Sepia.ts`
- `src/nodes/util/ImageGrid.ts`
- `src/workers/photonProcessor.ts`

---

## Phase 6: Dashboard & Editor UX Enhancements

**Status:** Depends on Phase 5

### Objectives

- Build Dashboard page with project list (cards/table view)
- Implement project management (create, delete, duplicate)
- Add custom context menu for nodes (Bypass, Preview, Collapse)
- Implement link-drag-to-empty-space node search
- Create settings modal (Worker Pool Limit slider)
- Add batch processing UI

### Deliverables

1. `src/views/Dashboard.vue` - Project list with cards
2. `src/components/dashboard/ProjectCard.vue` - Individual project card
3. `src/components/dashboard/ProjectList.vue` - List/table view
4. `src/components/editor/NodeContextMenu.vue` - Right-click menu
5. `src/components/editor/LinkDropHandler.vue` - Link drag handler
6. `src/components/settings/SettingsModal.vue` - Global settings
7. `src/components/dashboard/BatchProcessor.vue` - Batch run UI

### Dependencies

- Phase 5 complete

### Verification Criteria

- [ ] Dashboard displays all saved workflows
- [ ] Can create new project
- [ ] Can delete/duplicate projects
- [ ] Right-click on node shows context menu
- [ ] Bypass toggle works (node mode == 4)
- [ ] Preview shows cached image output
- [ ] Dragging link to empty space opens node search
- [ ] Settings modal saves worker pool limit
- [ ] Batch processing runs multiple workflows

### Key Files to Create

- `src/views/Dashboard.vue`
- `src/components/dashboard/ProjectCard.vue`
- `src/components/dashboard/ProjectList.vue`
- `src/components/editor/NodeContextMenu.vue`
- `src/components/editor/LinkDropHandler.vue`
- `src/components/settings/SettingsModal.vue`
- `src/components/dashboard/BatchProcessor.vue`

---

## Phase 7: Simple UI Toggle & Graph Generation

**Status:** Depends on Phase 6

### Objectives

- Create Simple UI form component (abstracted interface)
- Implement graph generation from Simple UI inputs
- Add toggle between Simple UI and Node Graph views
- Ensure Simple UI generates valid workflow JSON

### Deliverables

1. `src/components/simple/SimpleUI.vue` - Form-based interface
2. `src/utils/graphGenerator.ts` - Converts Simple UI inputs to graph JSON
3. `src/components/editor/ViewToggle.vue` - Toggle button component
4. Integration with existing graph execution engine

### Dependencies

- Phase 6 complete

### Verification Criteria

- [ ] Toggle switches between Simple UI and Node Graph
- [ ] Simple UI form captures: source images, filters, resize, output format
- [ ] Graph generator creates valid workflow JSON
- [ ] Generated graph executes correctly
- [ ] Simple UI "Run" button triggers graph execution

### Key Files to Create

- `src/components/simple/SimpleUI.vue`
- `src/utils/graphGenerator.ts`
- `src/components/editor/ViewToggle.vue`

---

## Phase 8: Plugin System (Security-Critical)

**Status:** Depends on Phase 7

### Objectives

- Implement sandboxed iframe plugin loader
- Create plugin registry system (plugins.json)
- Build secure postMessage communication
- Implement WASM plugin execution in workers
- Create plugin management UI (install, uninstall, list)

### Deliverables

1. `public/plugins.json` - Plugin registry manifest
2. `src/plugins/PluginLoader.ts` - Iframe sandbox manager
3. `src/plugins/PluginRegistry.ts` - Plugin registration system
4. `src/plugins/PluginSecurity.ts` - postMessage validation
5. `src/workers/pluginExecutor.ts` - WASM plugin execution in worker
6. `src/components/plugins/PluginManager.vue` - Management UI
7. Example plugin structure and documentation

### Dependencies

- Phase 7 complete

### Verification Criteria

- [ ] Plugins load in sandboxed iframe (sandbox="allow-scripts")
- [ ] Plugin JavaScript cannot access main app context
- [ ] postMessage communication works securely
- [ ] Plugin WASM files are stored in IndexedDB
- [ ] Plugin nodes register correctly
- [ ] Plugin nodes execute in worker (isolated)
- [ ] Plugin manager UI shows installed plugins
- [ ] Can install/uninstall plugins

### Key Files to Create

- `public/plugins.json`
- `src/plugins/PluginLoader.ts`
- `src/plugins/PluginRegistry.ts`
- `src/plugins/PluginSecurity.ts`
- `src/workers/pluginExecutor.ts`
- `src/components/plugins/PluginManager.vue`
- `docs/PLUGIN_DEVELOPMENT.md`

---

## Phase 9: Advanced Features (Optional Enhancements)

**Status:** Depends on Phase 8

### Objectives

- Implement WebGPU compute shaders for parallel operations
- Add subgraph support (using litegraph.js native feature)
- Create additional image processing nodes
- Performance optimizations and memory monitoring
- GitHub Pages deployment configuration

### Deliverables

1. `src/workers/webgpuProcessor.ts` - WebGPU compute shader handler
2. Subgraph node integration (using litegraph.js built-in)
3. Extended node library (brightness, contrast, blur, etc.)
4. `src/utils/memoryMonitor.ts` - performance.measureUserAgentSpecificMemory() integration
5. GitHub Actions workflow for deployment
6. `docs/DEPLOYMENT.md` - Deployment guide

### Dependencies

- Phase 8 complete

### Verification Criteria

- [ ] WebGPU compute shaders execute for parallel tasks
- [ ] Subgraphs can be created and nested
- [ ] Additional nodes work correctly
- [ ] Memory monitoring provides useful data
- [ ] Project deploys to GitHub Pages successfully

### Key Files to Create

- `src/workers/webgpuProcessor.ts`
- `src/nodes/advanced/*.ts` (additional nodes)
- `src/utils/memoryMonitor.ts`
- `.github/workflows/deploy.yml`
- `docs/DEPLOYMENT.md`

---

## Implementation Guidelines for AI Agents

### Before Starting a Phase

1. Read the full project plan document (`Batch Image Processor Project Plan.md`)
2. Review all previous phases' deliverables
3. Check dependencies are complete
4. Understand the verification criteria

### During Implementation

1. Follow the technology stack exactly (Vue 3, @comfyorg/litegraph.js, Photon.js, etc.)
2. Use `bun` instead of `npm` for all package management
3. Maintain TypeScript throughout
4. Follow the three-layer architecture (UI, Orchestration, Processing)
5. Implement security best practices (especially Phase 8)

### After Completing a Phase

1. Verify all verification criteria are met
2. Test integration with previous phases
3. Document any deviations or issues
4. Update this plan if blockers are discovered

### Critical Reminders

- **Phase 0 is mandatory** - coi-serviceworker must work before any WASM features
- **Use @comfyorg/litegraph.js** - NOT jagenjo/litegraph.js
- **Photon.js, not OpenCV.js** - For stability and bundle size
- **Sandboxed iframes for plugins** - Web Workers are NOT sufficient security
- **Dexie.js for all storage** - IndexedDB, not localStorage

---

## Phase Dependency Graph

```
Phase 0 (Foundation)
    ↓
Phase 1 (Database & UI)
    ↓
Phase 2 (Node Graph)
    ↓
Phase 3 (Execution Engine)
    ↓
Phase 4 (Caching System)
    ↓
Phase 5 (Image Nodes)
    ↓
Phase 6 (Dashboard & UX)
    ↓
Phase 7 (Simple UI)
    ↓
Phase 8 (Plugins)
    ↓
Phase 9 (Advanced Features)
```

Each phase builds on the previous, ensuring a stable foundation before adding complexity.