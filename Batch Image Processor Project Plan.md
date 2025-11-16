

# **Comprehensive Architectural Blueprint: Browser-Based Node Image Processor**

## **I. Strategic Feasibility and Core Architecture**

This report provides a comprehensive architectural plan for a browser-based, offline-first, node-based batch image processor, designed for static hosting on GitHub Pages. The analysis confirms the project's high feasibility, contingent on two critical, non-obvious technical decisions that will be detailed. The core philosophy is to leverage mature, existing libraries to construct a powerful application without "reinventing the wheel."

### **A. Feasibility Analysis: Cloning the ComfyUI Frontend**

A primary project goal is to leverage the frontend of ComfyUI 1, a powerful and modular graph-based interface. A direct "cloning" of this frontend is not only feasible but strategically recommended. However, this implementation must be based on ComfyUI's *new* technology stack, not its legacy codebase.

The original ComfyUI frontend was built using vanilla JavaScript ESM modules.2 This approach led to significant development friction and maintainability challenges, as the team was forced to reinvent solutions for problems (like state management) that modern frameworks solve efficiently.2

Consequently, the official ComfyUI team is actively migrating to a modern, more robust stack: **Vue, TypeScript, and Vite**.2 For this project, adopting this new stack (specifically Vue 3 3 and Vite 5) is a critical strategic decision. This alignment ensures that the project can directly benefit from the ongoing development of the official ComfyUI frontend 6, maintaining architectural compatibility and simplifying the porting of future features.

A deeper analysis reveals a foundational dependency that is non-optional: the litegraph.js library. While ComfyUI is widely known to use litegraph.js 8 as its node graph engine, it does *not* use the main public version. The Comfy Org maintains its own dedicated fork, **@comfyorg/litegraph.js**.6

This fork is "largely incompatible with the original".11 It incorporates "hundreds" of custom modifications essential to ComfyUI's operation, including a new TypeScript-based type schema, critical bug fixes (such as for zooming and connection handling), and custom events that power the ComfyUI user experience.11

Therefore, a foundational requirement for this project is to use the @comfyorg/litegraph.js fork from the outset. Any attempt to use the main jagenjo/litegraph.js repository 13 would result in immediate and total incompatibility with ComfyUI's workflow serialization format 14, custom node extensions 16, and core graph behaviors.

### **B. The Hosting Constraint: A Solution for GitHub Pages**

The project's two core requirements—high-performance processing and static hosting on GitHub Pages—are in direct technical conflict.

1. **The Need for High Performance:** High-performance in-browser computation, particularly multithreaded WebAssembly (WASM) and advanced Web Worker communication, depends on the availability of SharedArrayBuffer.17  
2. **The crossOriginIsolated Prerequisite:** For security reasons, browsers will only enable SharedArrayBuffer if the web page is in a crossOriginIsolated state.18  
3. **The Header Requirement:** Achieving this isolated state *requires* the server to send two specific HTTP headers with the page:  
   * Cross-Origin-Opener-Policy (COOP): same-origin 18  
   * Cross-Origin-Embedder-Policy (COEP): require-corp 18  
4. **The GitHub Pages Constraint:** GitHub Pages is a static hosting service.22 It **does not support** the configuration of custom HTTP headers.23 There is no .htaccess 26 or server configuration file to set the required COOP/COEP headers.

This contradiction renders the project infeasible as-stated. However, a well-established workaround exists that requires no server-side configuration. A **Service Worker** can be used to intercept the page's network requests and "emulate" the required headers by adding them to the response before the browser processes it.28

The library **coi-serviceworker** 30 is a lightweight, drop-in solution that implements this exact pattern.

Implementation Plan:  
The coi-serviceworker.js file will be placed in the root of the GitHub Pages repository.31 The main index.html file will include a single script tag: \<script src="coi-serviceworker.js"\>\</script\>.31 On a user's first visit, this script registers the service worker and reloads the page. On all subsequent loads, the service worker intercepts the request for the page and serves it with the necessary COOP/COEP headers, successfully enabling the crossOriginIsolated state.30  
This single-line solution is the linchpin of the project's feasibility. It unlocks SharedArrayBuffer 17 and, as an added benefit, enables high-precision memory monitoring via the performance.measureUserAgentSpecificMemory() API 32, which will be invaluable for debugging memory-intensive image processing tasks.35

### **C. High-Level Application Architecture (The Three-Layer Model)**

To ensure a responsive, non-blocking user experience, the application will be architected into three distinct processing layers.

1. **Layer 1: The UI Layer (Main Thread)**  
   * **Responsibility:** All user interaction (clicks, drags, scrolling), DOM manipulation, and application state management. This layer must *never* be blocked by computation.4  
   * **Technologies:** Vue 3 3 for component-based UI and the @comfyorg/litegraph.js 11 canvas for the node graph.  
2. **Layer 2: The Orchestration Layer (Web Worker Pool)**  
   * **Responsibility:** Managing the execution queue, graph traversal (topological sort), and dispatching discrete tasks to the processing layer. This layer acts as the "brain" or "general contractor" of the application.  
   * **Technologies:** A dedicated Web Worker pool, managed by a library such as workerpool.js.37 This abstracts the complexity of worker lifecycle management, task distribution, and communication.37  
   * **Communication:** Uses postMessage() 40 to send task definitions (e.g., "Run Node 5: Resize, Inputs: \[Image\_Hash\_A, 512, 512\]") to the processing workers and receive results (e.g., an ArrayBuffer or ImageBitmap) in return.  
3. **Layer 3: The Processing Layer (WASM \+ WebGPU)**  
   * **Responsibility:** Executing the actual, computationally-expensive image processing algorithms (e.g., filtering, resizing, colorspace conversion). This layer lives *inside* the Web Workers managed by Layer 2\.  
   * **Technologies:** WebAssembly (WASM) modules, specifically Photon.js 41, and, for highly parallel tasks, direct WebGPU Compute Shaders.42  
   * **Data:** This layer operates directly on raw binary data, such as ArrayBuffers and ImageBitmaps. This minimizes the expensive data serialization and communication overhead between the JavaScript (worker) and WASM contexts.44

## **II. Recommended Technology Stack**

The technology stack is selected to prioritize performance, maturity, and adherence to the "don't reinvent the wheel" philosophy.

* **1\. Frontend Framework: Vue 3 \+ Vite**  
  * **Justification:** As detailed in the feasibility analysis, this aligns directly with the ComfyUI team's new standard.2 Vue's progressive nature and component-based architecture 3 are exceptionally well-suited for building the complex, multi-part UI (dashboard, settings, editor). Vite provides a superior developer experience and has robust, first-class support for Web Worker 5 and WASM module imports.  
* **2\. Node Graph Library: @comfyorg/litegraph.js**  
  * **Justification:** This specific fork is a non-negotiable dependency for ComfyUI workflow compatibility.11 It is a canvas-based renderer, which is highly performant for large, complex graphs, avoiding the DOM bottlenecks of libraries like React Flow.11 It provides all necessary features, including subgraphs 46, widgets 47, and robust JSON serialization.15  
* **3\. Client-Side Database: Dexie.js**  
  * **Justification:** The "offline-first" requirement and the caching architecture demand a powerful client-side database.  
    * localStorage is wholly unsuitable. It is synchronous (blocking the main UI thread), limited to 5MB, and stores only strings, requiring constant, slow JSON serialization.49  
    * IndexedDB is the correct browser API. It is asynchronous (non-blocking) 49, supports massive data storage (up to 50% of disk space) 50, and can store complex objects, Blobs, and ArrayBuffers directly.52 Critically, IndexedDB is accessible from Web Workers 51, allowing the processing layer to cache results without involving the main thread.  
    * The native IndexedDB API is notoriously complex and "messy".51 Dexie.js 53 is the industry-standard wrapper that provides a clean, modern, Promise-based API 54, making database operations trivial. It will be used to store project workflows, node definitions, and cached intermediate image Blobs.56  
* **4\. Parallelism: workerpool.js**  
  * **Justification:** Manually managing a pool of Web Workers (handling state, task queues, errors, and termination) is complex.36 workerpool.js 37 is a mature library that abstracts this entire process. It provides a simple pool.exec() interface 37 to run functions in a worker, automatically managing the pool and ensuring the main thread remains responsive.4 The number of concurrent workers can be exposed as a user setting, respecting browser-specific limits.58  
* **5\. Core Image Processing (WASM): Photon.js**  
  * **Justification:** This is a critical decision point. Photon.js 41, a Rust-based WASM library, is recommended over the more traditional OpenCV.js.61 The decision rests on stability and bundle size, which are paramount for a web application.  
    * OpenCV.js is a port of a massive C++ desktop library.63 Its default WASM build is over 6MB, and even a heavily pruned build can be 2MB+.65 More importantly, OpenCV.js is *notorious* for memory management issues in the browser, with numerous persistent reports of memory leaks and "out of memory" (OOM) crashes.66 For an "offline-first" batch processor intended to run for long periods, this is an unacceptable stability risk.  
    * Photon.js is a modern library built in Rust 41 *specifically for the web*.60 Rust's compile-time memory safety prevents the entire class of memory leaks that plague OpenCV.js.71 Its bundle size is more compact 72, and its performance is excellent, with claims of 4-10x speedups over JavaScript.60 It provides over 90 functions 60, more than sufficient for this project's needs.  
* **6\. GPU Acceleration: WebGPU Compute Shaders**  
  * **Justification:** For "embarrassingly parallel" tasks (e.g., applying a brightness/contrast filter to millions of pixels simultaneously), the GPU will outperform any CPU-bound WASM code.  
  * WebGPU is the modern successor to WebGL.74 It provides a dedicated **Compute Shader** pipeline designed explicitly for general-purpose GPGPU computation, not just 3D graphics.42 This is the "metal" for maximum performance.  
  * As a simpler alternative, **gpu.js** 76 can be used. It automatically transpiles simple JavaScript functions into WebGL or WebGPU shaders 76, lowering the barrier to entry.  
* **7\. Hosting Prerequisite: coi-serviceworker**  
  * **Justification:** As established in the feasibility analysis 30, this is the non-optional component required to enable the crossOriginIsolated state 18 on GitHub Pages.

---

**Table 1: Technology Stack Recommendation & Justification**

| Category | Recommended Library | Alternatives | Justification for Recommendation |
| :---- | :---- | :---- | :---- |
| **Frontend Framework** | **Vue 3 \+ Vite** | React, Svelte | Aligns with ComfyUI's modern stack.2 Excellent performance and first-class integration with workers/WASM.3 |
| **Node Graph UI** | **@comfyorg/litegraph.js** | jagenjo/litegraph.js, React Flow | This is the **required** ComfyUI fork.11 Non-negotiable for ComfyUI workflow compatibility.14 Canvas-based for high performance.45 |
| **Client-Side Database** | **Dexie.js** | localForage, raw IndexedDB | Provides a robust, promise-based wrapper for IndexedDB.53 Essential for offline-first blob/workflow storage and worker access.51 |
| **Parallelism** | **workerpool.js** | Raw Web Workers | Mature library for managing a pool of workers.37 Abstracts complex task dispatch and lifecycle management, preventing main-thread blockage.4 |
| **Core Image (WASM)** | **Photon.js** | OpenCV.js, wasm-vips | **(See Table 2\)**. Rust-based, built for web.41 Avoids the large bundle size 65 and documented memory leaks 67 of OpenCV.js. |
| **GPU Acceleration** | **WebGPU Compute Shaders** | gpu.js, WebGL | Native, modern API for GPGPU tasks.42 gpu.js 76 is a simpler, JS-transpiled alternative if needed. |
| **Hosting Prerequisite** | **coi-serviceworker** | Netlify, Vercel | The **only** way to enable crossOriginIsolated 18 for SharedArrayBuffer 17 on GitHub Pages.29 |

---

**Table 2: Core Processing Library Analysis (WASM)**

| Library | Photon.js (Recommended) | OpenCV.js (Alternative) |
| :---- | :---- | :---- |
| **Core Technology** | Rust compiled to WASM 41 | C++ compiled to WASM 63 |
| **Primary Use Case** | High-performance, browser-native image processing.60 | Port of a comprehensive, academic/desktop CV library.62 |
| **Bundle Size** | Lightweight. Optimized for web. | **Very Large.** 6MB+ default.65 2MB+ even when heavily pruned. This is a significant payload for a web application.80 |
| **Memory Stability** | **High.** Rust's memory-safe architecture prevents entire classes of leaks by design.71 | **Low.** Multiple, persistent reports of in-browser memory leaks, OOM errors, and crashes.66 |
| **Performance** | Excellent. Claims 4-10x faster than JS.60 Rust/C++ WASM performance is comparable.71 | Good, but performance can be negated by JS/WASM communication overhead 44 and memory issues.67 |
| **Ecosystem** | Modern, growing. 90+ functions.60 | Massive, mature. Thousands of functions 81, but many are irrelevant to this project (e.g., real-time camera tracking, ML training).82 |
| **Architect's Verdict** | **The correct choice.** Stability, memory safety, and bundle size are the highest priorities for a browser-first application. Photon.js is purpose-built for this. | **High Risk.** The documented memory leaks 67 are unacceptable for an "offline-first" batch processor that will run for extended periods. |

---

## **III. Application UI/UX and Page Structure**

The application's UI will be split into distinct contexts to manage complexity, drawing inspiration from modern SaaS dashboards 84 and node-based design tools. we will use shadcn with tweakcn theme if possible e.g. `bunx shadcn@latest add https://tweakcn.com/r/themes/modern-minimal.json`

### **A. Page 1: The Dashboard (Project Manager)**

This is the application's entry point, focusing on project management, not graph editing.87

* **Layout:** A standard two-column dashboard layout. A fixed sidebar for navigation ("Projects," "Add-ons," "Settings") and a main content area.  
* **Core Components:**  
  * **Project List:** The main area will display a card-based or table-based list 84 of all saved workflows. This data is pulled from the Dexie.js database. Each project card will display Project Name, Last Modified, a thumbnail (if cached), and "Run Batch" / "Open Editor" buttons.  
  * **Controls:** Prominent buttons for "New Project" (creates a blank graph) and "Import Workflow" (loads a workflow from a JSON file).  
  * **Global Settings:** A modal or dedicated panel for application-wide settings. The most important setting will be a "Worker Pool Limit" slider, allowing users to configure the number of concurrent Web Workers 58 to balance performance against system resources.

### **B. Page 2: The Editor (The Node Graph)**

This is the primary workspace for building and testing workflows, powered by the @comfyorg/litegraph.js canvas.11

* **Layout:** A full-screen canvas environment. A top menu bar provides graph-level actions, and a toggleable side palette lists available nodes.  
* **Core UI/UX Enhancements:** To match the usability of ComfyUI, several enhancements to the default litegraph.js behavior are required.92  
  * **Top Menu Bar:** Contains "Save" (to Dexie.js), "Load," "Export" (to JSON), "Run Graph," and "Queue Graph."  
  * **Node Palette:** A searchable, categorized list of all registered nodes (e.g., "Input," "Filter," "Transform," "Add-ons").  
  * **Custom Context Menu:** Right-clicking on a node will be intercepted 94 to show a custom menu 96, as the default menu is insufficient. This menu will provide essential ComfyUI-like actions:  
    * Bypass: Toggles the node's mode to "Bypassed" (mode \== 4\) 16, causing the graph executor to skip it.  
    * Preview Output: For any node with an IMAGE output, this renders the node's currently cached (or executed) result in a modal or sidebar.  
    * Collapse: Toggles the node's visual state.16  
  * **Link Management:** A critical UX feature from ComfyUI is the ability to drag a connection link from a slot and drop it onto an empty canvas space. This action will be hooked to trigger the node search box, pre-filtered to show only nodes that are compatible with that slot's data type.12

### **C. The "Simple UI" Toggle**

This feature abstracts the node graph for non-technical users.97 It is not a separate application; it is a **graph-generation layer**.

The architecture for this toggle is as follows:

1. A toggle button 99 in the UI switches the main Vue component from the \<LGraphCanvas\> 16 to a simple, form-based "Simple UI" component.  
2. This form will present basic, high-level options:  
   * Input: "Select Source Images..."  
   * Operation 1: "Add Filter:"  
   * Operation 2: "Add Resize:, Width: "  
   * Output: "Export Format: \[PNG, JPG\]"  
3. When the user clicks "Run" in this simple view, the application **does not** run a separate logic path. Instead, it programmatically **generates the workflow JSON** for a graph that matches these settings (e.g., \[LoadImage\] \-\> \[Grayscale\] \-\> \-\>).  
4. This generated JSON is then loaded into the (currently hidden) LGraph object using app.graph.loadGraphData(generated\_json).16  
5. This graph is immediately submitted to the execution queue.

This approach is highly efficient, as it reuses 100% of the core node graph execution engine, ensuring consistency and maintainability.

## **IV. Node Graph Execution Architecture**

This section details the application's "engine," focusing on execution order, caching, and state management.

### **A. Graph Serialization and Execution Order**

The execution of the visual graph is deterministic and follows a standard process for Directed Acyclic Graphs (DAGs).102

1. **Serialization:** The visual graph, represented by the LGraph object, is serialized into a JSON object using the built-in graph.serialize() method.15 This JSON object contains the complete state: a list of all nodes, their properties (widget values), and a list of links (connections).  
2. **Topological Sort:** To execute the graph, the nodes must be run in the correct order, ensuring that a node only runs after its inputs are available.103 This is achieved with a **topological sort**.  
3. **Implementation:** We will not "reinvent the wheel." litegraph.js provides a built-in method for this: **LGraph.prototype.computeExecutionOrder()**.46  
4. Calling graph.computeExecutionOrder(false) 105 traverses the graph from the output nodes backward and populates an array: graph.\_nodes\_in\_order.16 This array is the precise, ordered list of nodes to be executed.  
5. **Dispatch:** The Orchestration Layer (Web Worker) will take this \_nodes\_in\_order array and iterate through it, dispatching an execution task for each node to the processing pool.

### **B. State Management: Caching and "Outdated" Nodes**

This architecture is the key to an efficient batch processor. It prevents the re-computation of unchanged work by implementing a **reactive graph system**.107

* **Core Concepts:**  
  * **Caching:** The output of *every* successfully executed node (e.g., an image Blob or ArrayBuffer) will be saved to the Dexie.js (IndexedDB) database.54 The key for this cached entry will be a **hash** derived from the node's function name, its parameter values (from widgets), and the hashes of its inputs.  
  * **Node State:** Every node in the LGraph object will be extended to have an internal state:  
    * Clean: The node's parameters and inputs are unchanged, and its cached output in Dexie.js is valid.  
    * Dirty: The node's *own* parameters (widgets) have been changed by the user.108  
    * Check (or "Outdated"): The node itself has not been changed, but one of its *upstream* parents is Dirty or Check.108 This is the visual "outdated" state.

This system works in two phases:

Phase 1: Push-Based Invalidation (User Action)  
This phase is triggered when the user interacts with the graph.

1. **User Action:** A user changes a parameter on a node (e.g., changes the width widget 47 on a Resize node).  
2. **Mark Dirty:** An event listener on the node (onPropertyChanged) fires. The Resize node's state is immediately set to Dirty.108  
3. **Propagate "Outdated" (Check):** The Resize node then traverses its *output* links to find all its children (descendants). It recursively sets the state of *all* descendant nodes to Check.108 This is a "push-based" 108 invalidation. The UI will instantly update to visually mark all these "outdated" nodes (e.g., with a yellow outline).

Phase 2: Pull-Based Evaluation (Graph Execution)  
This phase is triggered when the user clicks "Run Graph."

1. **Start at the End:** The graph executor gets the \_nodes\_in\_order array but starts by requesting the *terminal* nodes (e.g., SaveImage).  
2. **Recursive Check:** It calls an updateIfNecessary()-style function 109 on the SaveImage node.  
   * The SaveImage node (state: Check) sees it is outdated. It recursively calls updateIfNecessary() on its parent, the Resize node.  
   * The Resize node (state: Dirty) sees it is dirty. It recursively calls updateIfNecessary() on its parent, the LoadImage node.  
   * The LoadImage node (state: Clean, as it was not changed) checks its cache. The result is valid. It does nothing and returns its cached data's hash.  
3. **Execution Unwinds:**  
   * The Resize node, now having its input from the Clean parent, proceeds. It knows it is Dirty and *must* re-run.  
   * It dispatches its task (e.g., Photon.js::resize()) to the processing worker pool.  
   * The worker returns the new image Blob.  
   * The Resize node calculates a new output hash, saves the Blob to the Dexie.js cache 56, sets its own state to Clean, and returns the new data.  
   * The SaveImage node (state: Check) now receives the new data from Resize. It executes its logic (e.g., triggering a file download), sets its state to Clean, and the process completes.

This "pull-based" evaluation 109 ensures that only the Dirty nodes and their Check ("outdated") descendants are ever evaluated. If a user changes a value and then *changes it back* to the original value, the node (though marked Dirty) will calculate its hash during execution, find a match in the Dexie.js cache 56, and skip processing entirely, loading the cached result instead. This is the foundation of an efficient caching and batching system.

## **V. Node and Graph Definitions**

The application's functionality is defined by its library of nodes. These are built by extending the litegraph.js framework.16

### **A. Node Definition Schema**

A new node type is registered with the system by calling LiteGraph.registerNodeType(type, base\_class).111 The base\_class is a JavaScript class that defines the node's appearance, I/O, and behavior.

* **Core Method: onExecute()** 13: This is the primary function called by the graph executor (from the \_nodes\_in\_order list). In this architecture, the onExecute method will be an async function that awaits a call to the workerpool.js (Layer 2).37 This call will pass the node's parameters and input data. The worker will return the processed Blob or ArrayBuffer, which onExecute will then set as its output.  
* **Core Method: onPropertyChanged():** This hook is called when a widget's value is changed by the user. This method will be implemented to trigger the "Mark Dirty" 110 and "Propagate Outdated" 108 logic described in the previous section.  
* **Widgets:** UI elements (sliders, toggles, text boxes) are added to the node in its constructor via this.addWidget(type, name, value,...).16 These widgets are automatically linked to the node's properties object for serialization.15

### **B. Core Node Library (Examples)**

The initial library will consist of essential image processing functions.

* **Input/LoadImage:**  
  * **Outputs:** \[{name: "image", type: "IMAGE"}\]  
  * **Widgets:** A "Load Image" button widget that opens a file dialog.  
* **Output/SaveImage:**  
  * **Inputs:** \[{name: "image", type: "IMAGE"}\]  
  * **Widgets:** A text widget for filename, a combo widget 47 for format ("png", "jpeg", "webp"), and a button widget to trigger the save.  
* **Output/PreviewImage:**  
  * **Inputs:** \[{name: "image", type: "IMAGE"}\]  
  * **Widgets:** This node will use addCustomWidget 16 to add an HTML5 Canvas element 113 directly into the node's body, allowing it to render the incoming image for in-graph preview.  
* **Transform/Resize:**  
  * **Inputs:** \[{name: "image", type: "IMAGE"}\]  
  * **Outputs:** \[{name: "image", type: "IMAGE"}\]  
  * **Widgets:** number widgets 47 for width and height, and a combo widget for filter\_type (e.g., "Nearest", "Lanczos3").  
  * **onExecute:** Calls Photon.js::resize().  
* **Transform/Crop (Visual):**  
  * **Inputs:** \[{name: "image", "type": "IMAGE"}\]  
  * **Outputs:** \[{name: "image", "type": "IMAGE"}\]  
  * **Widgets:** A "Select Crop Area" button. This button will use addDOMWidget 16 to launch a modal. This modal will contain a visual cropping tool using the **Cropper.js** library.115 This is a prime example of reusing an existing, mature library.  
* **Filter/Grayscale:**  
  * **Inputs/Outputs:** IMAGE to IMAGE.  
  * **onExecute:** Calls Photon.js::grayscale().  
* **Filter/Sepia:**  
  * **Inputs/Outputs:** IMAGE to IMAGE.  
  * **onExecute:** Calls Photon.js::sepia().  
* **Util/ImageGrid:**  
  * **Inputs:** \[{name: "images", type: "IMAGE"}\] (takes an array of images).  
  * **Outputs:** \[{name: "image", type: "IMAGE"}\]  
  * **onExecute:** Creates a new HTML5 Canvas, calculates a grid layout 113, and composites all input images into a single grid image using drawImage().114

### **C. Node Grouping (Subgraphs)**

Complexity will be managed using litegraph.js's native **Subgraph** feature.46 This is a built-in function, not a feature to be developed.

A "Subgraph" is a special node type that contains an entire, independent LGraph instance. Users can double-click this node to "enter" it. Inside the subgraph, special GraphInput 123 and GraphOutput nodes can be added. These nodes automatically create corresponding input and output slots 125 on the parent Subgraph node in the main graph.

This allows users to build a complex, reusable "Watermark" or "Sharpen" graph, collapse it into a single Subgraph node 121, and reuse it multiple times. The subgraph's JSON definition is simply nested within the main graph's serialization file.15

---

**Table 3: Node Definition Schema (Simplified)**

| Property | Type | Description & Snippet Reference |
| :---- | :---- | :---- |
| type | String | Unique name/path of the node (e.g., "Filter/Grayscale").111 |
| title | String | The user-friendly title displayed on the node.111 |
| inputs | Array\<Object\> | Defines the input slots: \[{name: "image", type: "IMAGE"}\].16 |
| outputs | Array\<Object\> | Defines the output slots: \[{name: "image", type: "IMAGE"}\].16 |
| properties | Object | Data to be serialized with the node, often linked to widgets.15 |
| onExecute | Function | The core logic. Called by the graph runner.112 This will call the worker pool. |
| onPropertyChanged | Function | A hook called when a widget value changes. Will be used to trigger the "dirty" state.110 |
| widgets | Array | (Added via this.addWidget()) Defines UI elements like sliders, text, or toggles.16 |

---

## **VI. Scalability: The Custom Add-On (Plugin) System**

A scalable add-on system is essential for longevity. This system must be designed with a **zero-trust security model** to protect users from malicious, user-generated scripts.

### **A. The Security Imperative: Zero-Trust Architecture**

* **The Threat:** The single greatest risk to this application is loading untrusted, third-party JavaScript. A malicious plugin, if loaded directly (\<script src="..."\>), gains full access to the main application's JavaScript context.126 It could steal user data from Dexie.js, hijack the UI, redirect the user, or exfiltrate processed images.129  
* **The Solution:** The plugin's code must *never* run in the main application's context. All untrusted code will be executed in a **sandboxed iframe** 131, and all communication will occur *only* via postMessage().134  
* **iframe vs. Web Worker Sandbox:** A Web Worker is **not** a sufficient security sandbox.135 While a worker lacks DOM access, it *can* still access IndexedDB 51 and make network requests with fetch().36 A malicious worker could easily read and exfiltrate all user data from the database. A sandboxed iframe with a strict sandbox attribute and a Content Security Policy (CSP) 131 is the only truly secure boundary for untrusted code.

### **B. Plugin Architecture and Loading Workflow**

This workflow ensures that plugin code *describes* functionality but never *executes* in the main application context.

1. **Plugin Registry:** The application will fetch a plugins.json manifest from the main GitHub repository.137 This file lists approved add-ons, their names, descriptions, and the URL to their plugin.html loader file.  
2. Plugin Installation: When a user "installs" a plugin, the main application creates a new, hidden iframe in the DOM:  
   \<iframe src="\[plugin-url\]/plugin.html" sandbox="allow-scripts"\>\</iframe\>.131  
   The sandbox="allow-scripts" attribute is critical: it allows the iframe to execute its own JavaScript but denies it access to window.parent, localStorage, IndexedDB, and the main page's DOM.131  
3. **Plugin Registration (via postMessage)**:  
   * The main application's window adds an event listener for message events.134  
   * The plugin.html, running in its isolated sandbox 132, executes its JavaScript. It has no access to the app or LiteGraph objects. Its *only* capability is to call postMessage().  
   * The plugin script sends a registration object, which is received by the main app *as plain data*:  
     JSON  
     {  
       "type": "register-nodes",  
       "nodes": \[  
         { "type": "MyAddon/MagicFilter", "title": "Magic Filter",... }  
       \],  
       "wasm": {  
         "magic\_filter": "url\_to\_magic\_filter.wasm"  
       }  
     }

4. **Main App Integration (Secure Integration):**  
   * The main application receives this message. It *safely parses* the nodes JSON.  
   * It dynamically fetches the plugin's WASM file (url\_to\_magic\_filter.wasm) as an ArrayBuffer.  
   * It stores this ArrayBuffer in Dexie.js (IndexedDB), keyed by the plugin's name (e.g., plugin-magic-filter-wasm).  
   * It calls LiteGraph.registerNodeType() 111 for each node definition provided. The onExecute function for this new node is a **proxy**. This proxy function's *only* job is to tell the Orchestration Layer: "run the WASM function magic\_filter from the WASM file plugin-magic-filter-wasm."  
5. **Secure Plugin Execution:**  
   * When the user's graph executes this "Magic Filter" node, the onExecute proxy fires.  
   * The Orchestration Worker (Layer 2\) receives the task.  
   * It retrieves the plugin's WASM ArrayBuffer from Dexie.js (which is safe, as it's just binary data).  
   * It compiles and instantiates this WASM module *inside the worker* (WebAssembly.instantiate()).  
   * It executes the magic\_filter function on the input data.

This architecture is robust, scalable, and secure.140 The plugin's JavaScript (which is untrusted) is used only to *register* its components. The plugin's WASM (which is also untrusted) is safely executed in a worker where it has no access to any browser APIs, I/O, or user data. This separates the *description* of a plugin from its *execution*, providing maximum security.

## **VII. Conclusions and Strategic Recommendations**

The analysis confirms that the proposed project—a browser-based, offline-first, node-based image processor hosted on GitHub Pages—is **highly feasible**. Its success, however, is contingent on the correct implementation of several critical, non-obvious architectural decisions.

**Key Recommendations:**

1. **Solve the Hosting Constraint Immediately:** The *first* task of the project must be to implement the coi-serviceworker.30 This is the linchpin that enables the crossOriginIsolated state 18 on GitHub Pages, which in turn unlocks the SharedArrayBuffer 17 and performance.measureUserAgentSpecificMemory() 32 APIs required for the high-performance architecture.  
2. **Use the Correct ComfyUI Dependencies:** The project *must* use the official ComfyUI stack: **Vue 3 \+ Vite** 2 for the frontend and the **@comfyorg/litegraph.js fork** 11 for the node graph. Using the main litegraph.js library will result in critical incompatibility.  
3. **Prioritize Stability (Choose Photon.js):** The core processing engine should be **Photon.js**.41 Its Rust-based, memory-safe architecture and smaller bundle size 60 make it the superior choice for a browser-based application. The well-documented memory leaks 66 and large bundle size 65 of OpenCV.js present an unacceptable stability risk for a long-running batch processor.  
4. **Implement a Robust Caching System:** The "Outdated" state management and caching system (detailed in Section IV) is not optional; it is the core of an efficient processor. This system, built on Dexie.js (IndexedDB) 53 and a "Dirty/Check" 108 propagation model, is essential to prevent redundant computation.  
5. **Enforce a Zero-Trust Plugin Architecture:** The add-on system must be built on a sandboxed iframe 131 and postMessage() 134 foundation. A Web Worker is *not* a sufficient security sandbox.135 Any deviation from this model will expose all user data to trivial theft by a malicious plugin.126

By adhering to this architectural blueprint, the project can successfully leverage the best of the ComfyUI interface while building a secure, stable, and high-performance offline processing tool that runs entirely within the browser on a static host.

#### **Works cited**

1. comfyanonymous/ComfyUI: The most powerful and modular diffusion model GUI, api and backend with a graph/nodes interface. \- GitHub, accessed on November 13, 2025, [https://github.com/comfyanonymous/ComfyUI](https://github.com/comfyanonymous/ComfyUI)  
2. \[Announcement\] ComfyUI Frontend Modernization: Transitioning to a New Era on August 15, 2024 · Issue \#4169 \- GitHub, accessed on November 13, 2025, [https://github.com/comfyanonymous/ComfyUI/issues/4169](https://github.com/comfyanonymous/ComfyUI/issues/4169)  
3. Optimize Vue with Web Workers \- OpenReplay Blog, accessed on November 13, 2025, [https://blog.openreplay.com/optimize-vue-with-web-workers/](https://blog.openreplay.com/optimize-vue-with-web-workers/)  
4. Optimizing Vue.js apps with web workers \- LogRocket Blog, accessed on November 13, 2025, [https://blog.logrocket.com/optimizing-vue-js-apps-web-workers/](https://blog.logrocket.com/optimizing-vue-js-apps-web-workers/)  
5. How do I build Vue+Vite project that contains web worker and WASM? \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/79600073/how-do-i-build-vuevite-project-that-contains-web-worker-and-wasm](https://stackoverflow.com/questions/79600073/how-do-i-build-vuevite-project-that-contains-web-worker-and-wasm)  
6. Comfy Org \- GitHub, accessed on November 13, 2025, [https://github.com/comfy-org](https://github.com/comfy-org)  
7. Comfy-Org/ComfyUI\_frontend: Official front-end implementation of ComfyUI \- GitHub, accessed on November 13, 2025, [https://github.com/Comfy-Org/ComfyUI\_frontend](https://github.com/Comfy-Org/ComfyUI_frontend)  
8. Use ComfyUI for building data workflows with Pandas, and other data manipulation libraries., accessed on November 13, 2025, [https://www.reddit.com/r/comfyui/comments/1h656f9/use\_comfyui\_for\_building\_data\_workflows\_with/](https://www.reddit.com/r/comfyui/comments/1h656f9/use_comfyui_for_building_data_workflows_with/)  
9. Which Platform is ComfyUI built on? \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/comfyui/comments/1d1sq47/which\_platform\_is\_comfyui\_built\_on/](https://www.reddit.com/r/comfyui/comments/1d1sq47/which_platform_is_comfyui_built_on/)  
10. What framework does ComfyUI use? \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/comfyui/comments/1634y4e/what\_framework\_does\_comfyui\_use/](https://www.reddit.com/r/comfyui/comments/1634y4e/what_framework_does_comfyui_use/)  
11. Comfy-Org/litegraph.js: ARCHIVED (See README). A graph node engine and editor written in Javascript similar to PD or UDK Blueprints, comes with its own editor in HTML5 Canvas2D. The engine can run client side or server side using Node. It allows to export graphs as JSONs to be \- GitHub, accessed on November 13, 2025, [https://github.com/Comfy-Org/litegraph.js/](https://github.com/Comfy-Org/litegraph.js/)  
12. implement release\_link\_on\_empty\_shows\_menu using the LiteGraph.js ComfyUI fork, accessed on November 13, 2025, [https://stackoverflow.com/questions/79650585/implement-release-link-on-empty-shows-menu-using-the-litegraph-js-comfyui-fork](https://stackoverflow.com/questions/79650585/implement-release-link-on-empty-shows-menu-using-the-litegraph-js-comfyui-fork)  
13. jagenjo/litegraph.js: A graph node engine and editor written in Javascript similar to PD or UDK Blueprints, comes with its own editor in HTML5 Canvas2D. The engine can run client side or server side using Node. It allows to export graphs as JSONs to be included in applications independently. \- GitHub, accessed on November 13, 2025, [https://github.com/jagenjo/litegraph.js/](https://github.com/jagenjo/litegraph.js/)  
14. Getting Started with ComfyUI from JSON Generation Requests | by Enchic Gong \- Medium, accessed on November 13, 2025, [https://medium.com/@alwayswithya/getting-started-with-comfyui-from-json-generation-requests-435380ced924](https://medium.com/@alwayswithya/getting-started-with-comfyui-from-json-generation-requests-435380ced924)  
15. LiteGraph JS integration \- Panel \- HoloViz Discourse, accessed on November 13, 2025, [https://discourse.holoviz.org/t/litegraph-js-integration/4091](https://discourse.holoviz.org/t/litegraph-js-integration/4091)  
16. Comfy Objects \- LiteGraph \- ComfyUI Official Documentation, accessed on November 13, 2025, [https://docs.comfy.org/custom-nodes/js/javascript\_objects\_and\_hijacking](https://docs.comfy.org/custom-nodes/js/javascript_objects_and_hijacking)  
17. Allow setting COOP and COEP headers in Github Pages · community · Discussion \#13309, accessed on November 13, 2025, [https://github.com/orgs/community/discussions/13309](https://github.com/orgs/community/discussions/13309)  
18. Window: crossOriginIsolated property \- Web APIs | MDN, accessed on November 13, 2025, [https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated)  
19. SharedArrayBuffer overview and implementation \- Zoom Developer Platform, accessed on November 13, 2025, [https://developers.zoom.us/blog/sharedarraybuffer-overview-and-implementation/](https://developers.zoom.us/blog/sharedarraybuffer-overview-and-implementation/)  
20. A guide to enable cross-origin isolation | Articles \- web.dev, accessed on November 13, 2025, [https://web.dev/articles/cross-origin-isolation-guide](https://web.dev/articles/cross-origin-isolation-guide)  
21. Cross-Origin-Embedder-Policy (COEP) header \- HTTP \- MDN Web Docs, accessed on November 13, 2025, [https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy)  
22. Creating a GitHub Pages site, accessed on November 13, 2025, [https://docs.github.com/articles/creating-project-pages-manually](https://docs.github.com/articles/creating-project-pages-manually)  
23. phanan/htaccess: A collection of useful .htaccess snippets. \- GitHub, accessed on November 13, 2025, [https://github.com/phanan/htaccess](https://github.com/phanan/htaccess)  
24. Configure GitHub Pages CORS headers? · community · Discussion \#157852, accessed on November 13, 2025, [https://github.com/orgs/community/discussions/157852](https://github.com/orgs/community/discussions/157852)  
25. Is there an alternative to .htaccess for GitHub Pages? \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/13446435/is-there-an-alternative-to-htaccess-for-github-pages](https://stackoverflow.com/questions/13446435/is-there-an-alternative-to-htaccess-for-github-pages)  
26. Does htaccess work on GitHub Pages? · community · Discussion \#23723, accessed on November 13, 2025, [https://github.com/orgs/community/discussions/23723](https://github.com/orgs/community/discussions/23723)  
27. HSTS (and other security headers) for GitHub Pages with custom domains · community · Discussion \#4444, accessed on November 13, 2025, [https://github.com/orgs/community/discussions/4444](https://github.com/orgs/community/discussions/4444)  
28. Setting the COOP and COEP headers on static hosting like GitHub Pages \- Blogccasion, accessed on November 13, 2025, [https://blog.tomayac.com/2025/03/08/setting-coop-coep-headers-on-static-hosting-like-github-pages/](https://blog.tomayac.com/2025/03/08/setting-coop-coep-headers-on-static-hosting-like-github-pages/)  
29. Github pages, HTTP headers \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/14798589/github-pages-http-headers](https://stackoverflow.com/questions/14798589/github-pages-http-headers)  
30. Is there any way to use SharedArrayBuffer on GitHub Pages? \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/68609682/is-there-any-way-to-use-sharedarraybuffer-on-github-pages](https://stackoverflow.com/questions/68609682/is-there-any-way-to-use-sharedarraybuffer-on-github-pages)  
31. Patching COOP & COEP headers for GitHub Pages Deployment \- Wasmer Docs, accessed on November 13, 2025, [https://docs.wasmer.io/sdk/wasmer-js/how-to/coop-coep-headers](https://docs.wasmer.io/sdk/wasmer-js/how-to/coop-coep-headers)  
32. WICG/performance-measure-memory: performance.measureMemory API \- GitHub, accessed on November 13, 2025, [https://github.com/WICG/performance-measure-memory](https://github.com/WICG/performance-measure-memory)  
33. Monitor your web page's total memory usage with measureUserAgentSpecificMemory(), accessed on November 13, 2025, [https://web.dev/articles/monitor-total-page-memory-usage](https://web.dev/articles/monitor-total-page-memory-usage)  
34. Making your website "cross-origin isolated" using COOP and COEP | Articles \- web.dev, accessed on November 13, 2025, [https://web.dev/articles/coop-coep](https://web.dev/articles/coop-coep)  
35. undefined error when using measureUserAgentSpecificMemory · Issue \#30 · WICG/performance-measure-memory \- GitHub, accessed on November 13, 2025, [https://github.com/WICG/performance-measure-memory/issues/30](https://github.com/WICG/performance-measure-memory/issues/30)  
36. Web Workers API \- Web APIs \- MDN Web Docs \- Mozilla, accessed on November 13, 2025, [https://developer.mozilla.org/en-US/docs/Web/API/Web\_Workers\_API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)  
37. josdejong/workerpool: Offload tasks to a pool of workers on node.js and in the browser \- GitHub, accessed on November 13, 2025, [https://github.com/josdejong/workerpool](https://github.com/josdejong/workerpool)  
38. Using Web Workers and Paralle.js for Parallel Computing in JavaScript \- Scribbler, accessed on November 13, 2025, [https://scribbler.live/2024/04/15/Using-Web-Workers-and-Parallel-JS.html](https://scribbler.live/2024/04/15/Using-Web-Workers-and-Parallel-JS.html)  
39. An overview of web workers | web.dev, accessed on November 13, 2025, [https://web.dev/learn/performance/web-worker-overview](https://web.dev/learn/performance/web-worker-overview)  
40. Use web workers to run JavaScript off the browser's main thread | Articles \- web.dev, accessed on November 13, 2025, [https://web.dev/articles/off-main-thread](https://web.dev/articles/off-main-thread)  
41. silvia-odwyer/photon: Rust/WebAssembly image processing library \- GitHub, accessed on November 13, 2025, [https://github.com/silvia-odwyer/photon](https://github.com/silvia-odwyer/photon)  
42. WebGPU Compute Shader Basics, accessed on November 13, 2025, [https://webgpufundamentals.org/webgpu/lessons/webgpu-compute-shaders.html](https://webgpufundamentals.org/webgpu/lessons/webgpu-compute-shaders.html)  
43. Your first WebGPU app \- Google Codelabs, accessed on November 13, 2025, [https://codelabs.developers.google.com/your-first-webgpu-app](https://codelabs.developers.google.com/your-first-webgpu-app)  
44. How come JS is faster than C Web Assembly in image and video processing, according to these tests? : r/webdev \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/webdev/comments/wupkra/how\_come\_js\_is\_faster\_than\_c\_web\_assembly\_in/](https://www.reddit.com/r/webdev/comments/wupkra/how_come_js_is_faster_than_c_web_assembly_in/)  
45. Why... Is ComfyUI using LiteGraph.JS? : r/StableDiffusion \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/StableDiffusion/comments/1k5y6d7/why\_is\_comfyui\_using\_litegraphjs/](https://www.reddit.com/r/StableDiffusion/comments/1k5y6d7/why_is_comfyui_using_litegraphjs/)  
46. litegraph.js \- GitHub Pages, accessed on November 13, 2025, [https://paladium-developpement.github.io/litegraph.js/](https://paladium-developpement.github.io/litegraph.js/)  
47. LiteGraph: create and use widgets \- YouTube, accessed on November 13, 2025, [https://www.youtube.com/watch?v=5kYQJcXeR1U](https://www.youtube.com/watch?v=5kYQJcXeR1U)  
48. litegraph.js, accessed on November 13, 2025, [https://tamats.com/projects/litegraph/](https://tamats.com/projects/litegraph/)  
49. How is indexedDB conceptually different from HTML5 local storage? \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/5924485/how-is-indexeddb-conceptually-different-from-html5-local-storage](https://stackoverflow.com/questions/5924485/how-is-indexeddb-conceptually-different-from-html5-local-storage)  
50. LocalStorage vs IndexedDB: JavaScript Guide (Storage, Limits & Best Practices), accessed on November 13, 2025, [https://dev.to/tene/localstorage-vs-indexeddb-javascript-guide-storage-limits-best-practices-fl5](https://dev.to/tene/localstorage-vs-indexeddb-javascript-guide-storage-limits-best-practices-fl5)  
51. Any downsides to using indexedDB vs localStorage? : r/sveltejs \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/sveltejs/comments/15rj12h/any\_downsides\_to\_using\_indexeddb\_vs\_localstorage/](https://www.reddit.com/r/sveltejs/comments/15rj12h/any_downsides_to_using_indexeddb_vs_localstorage/)  
52. IndexedDB vs. localStorage: The Best Way to Store Large Data in the Browser | Thucde.dev, accessed on November 13, 2025, [https://thucde.dev/indexeddb-vs-localstorage-the-best-way-to-store-large](https://thucde.dev/indexeddb-vs-localstorage-the-best-way-to-store-large)  
53. Getting Started with Dexie.js, accessed on November 13, 2025, [https://dexie.org/docs/Tutorial/Getting-started](https://dexie.org/docs/Tutorial/Getting-started)  
54. Using Dexie.js to write slick IndexedDB code \- DEV Community, accessed on November 13, 2025, [https://dev.to/andyhaskell/using-dexie-js-to-write-slick-indexeddb-code-304o](https://dev.to/andyhaskell/using-dexie-js-to-write-slick-indexeddb-code-304o)  
55. Best Practices \- Dexie.js, accessed on November 13, 2025, [https://dexie.org/docs/Tutorial/Best-Practices](https://dexie.org/docs/Tutorial/Best-Practices)  
56. Using IndexedDB \- Web APIs \- MDN Web Docs, accessed on November 13, 2025, [https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB\_API/Using\_IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB)  
57. Simplify IndexedDB using Dexie.JS & Dexie.JS implementation in ReactJS | by Cleverzone, accessed on November 13, 2025, [https://cleverzone.medium.com/simplify-indexeddb-using-dexie-js-dexie-js-implementation-in-reactjs-48429c66f8ef](https://cleverzone.medium.com/simplify-indexeddb-using-dexie-js-dexie-js-implementation-in-reactjs-48429c66f8ef)  
58. javascript \- Number of Web Workers Limit \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/13574158/number-of-web-workers-limit](https://stackoverflow.com/questions/13574158/number-of-web-workers-limit)  
59. Web Workers 101: The Ultimate Guide to Multithreading in JavaScript \- Medium, accessed on November 13, 2025, [https://medium.com/@rijulsarji/web-workers-101-the-ultimate-guide-to-multithreading-in-javascript-63c4ffe20281](https://medium.com/@rijulsarji/web-workers-101-the-ultimate-guide-to-multithreading-in-javascript-63c4ffe20281)  
60. Photon: A WebAssembly Image Processing Library, accessed on November 13, 2025, [https://silvia-odwyer.github.io/photon/](https://silvia-odwyer.github.io/photon/)  
61. Measuring Opencv.js performance with Wasm execution engine in desktop, embedded and mobile browsers, accessed on November 13, 2025, [http://170.210.201.137/pdfs/saiv/SAIV-08.pdf](http://170.210.201.137/pdfs/saiv/SAIV-08.pdf)  
62. OpenCV \- Open Computer Vision Library, accessed on November 13, 2025, [https://opencv.org/](https://opencv.org/)  
63. Performance Evaluation of Digital Image Processing on the Web using WebAssembly \- DiVA portal, accessed on November 13, 2025, [https://www.diva-portal.org/smash/get/diva2:1764648/FULLTEXT02.pdf](https://www.diva-portal.org/smash/get/diva2:1764648/FULLTEXT02.pdf)  
64. Computer Vision .js frameworks you need to know \- freeCodeCamp, accessed on November 13, 2025, [https://www.freecodecamp.org/news/computer-vision-js-frameworks-you-need-to-know-b233996103ce/](https://www.freecodecamp.org/news/computer-vision-js-frameworks-you-need-to-know-b233996103ce/)  
65. opencv\_js.wasm is too large \- OpenCV Q\&A Forum, accessed on November 13, 2025, [https://answers.opencv.org/question/229032/opencv\_jswasm-is-too-large/](https://answers.opencv.org/question/229032/opencv_jswasm-is-too-large/)  
66. OpenCV in the Browser? Lets give it a try \- Software \- Kinograph Forums, accessed on November 13, 2025, [https://forums.kinograph.cc/t/opencv-in-the-browser-lets-give-it-a-try/2649](https://forums.kinograph.cc/t/opencv-in-the-browser-lets-give-it-a-try/2649)  
67. Memory Management in Opencv.js, accessed on November 13, 2025, [https://answers.opencv.org/question/223059/memory-management-in-opencvjs/](https://answers.opencv.org/question/223059/memory-management-in-opencvjs/)  
68. OpenCV.js assigned Mat object memory isnt collected by garbage collection · Issue \#15060, accessed on November 13, 2025, [https://github.com/opencv/opencv/issues/15060](https://github.com/opencv/opencv/issues/15060)  
69. Memory leak issue on firefox with opencv.js. \[Question\] \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/firefox/comments/mecemi/memory\_leak\_issue\_on\_firefox\_with\_opencvjs/](https://www.reddit.com/r/firefox/comments/mecemi/memory_leak_issue_on_firefox_with_opencvjs/)  
70. WASM Image Studio: High-Performance Image Filters with Leptos and DaisyUI | by Carlo C., accessed on November 13, 2025, [https://autognosi.medium.com/wasm-image-studio-high-performance-image-filters-with-leptos-and-daisyui-aee8bde1565e](https://autognosi.medium.com/wasm-image-studio-high-performance-image-filters-with-leptos-and-daisyui-aee8bde1565e)  
71. C++ vs Rust for fast Computer Vision/Deep Learning? : r/cpp \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/cpp/comments/1j930na/c\_vs\_rust\_for\_fast\_computer\_visiondeep\_learning/](https://www.reddit.com/r/cpp/comments/1j930na/c_vs_rust_for_fast_computer_visiondeep_learning/)  
72. JavaScript vs WebAssembly performance for Canvas particle system | by Leo \- Medium, accessed on November 13, 2025, [https://medium.com/source-true/javascript-vs-webassembly-performance-for-canvas-particle-system-4c4a526145d8](https://medium.com/source-true/javascript-vs-webassembly-performance-for-canvas-particle-system-4c4a526145d8)  
73. Will web assembly binaries be smaller than JavaScript/TypeScript bundles?, accessed on November 13, 2025, [https://stackoverflow.com/questions/62274274/will-web-assembly-binaries-be-smaller-than-javascript-typescript-bundles](https://stackoverflow.com/questions/62274274/will-web-assembly-binaries-be-smaller-than-javascript-typescript-bundles)  
74. WebGPU API \- MDN Web Docs \- Mozilla, accessed on November 13, 2025, [https://developer.mozilla.org/en-US/docs/Web/API/WebGPU\_API](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API)  
75. The Compute Shader Tutorial \#1 \- Barth Cave, accessed on November 13, 2025, [https://barthpaleologue.github.io/Blog/posts/the-compute-shader-tutorial-1/](https://barthpaleologue.github.io/Blog/posts/the-compute-shader-tutorial-1/)  
76. gpujs/gpu.js: GPU Accelerated JavaScript \- GitHub, accessed on November 13, 2025, [https://github.com/gpujs/gpu.js/](https://github.com/gpujs/gpu.js/)  
77. GPU.js \- GPU accelerated JavaScript, accessed on November 13, 2025, [https://gpu.rocks/](https://gpu.rocks/)  
78. idb vs localforage vs dexie | JavaScript IndexedDB Libraries Comparison \- NPM Compare, accessed on November 13, 2025, [https://npm-compare.com/dexie,idb,localforage](https://npm-compare.com/dexie,idb,localforage)  
79. OpenCV and WebAssembly \- Omar Islas, accessed on November 13, 2025, [https://www.oislas.com/blog/opencv\_wasm/](https://www.oislas.com/blog/opencv_wasm/)  
80. Comparison of JS Frameworks in terms of size of built js file \- GitHub, accessed on November 13, 2025, [https://github.com/MarioVieilledent/js-framework-comparison](https://github.com/MarioVieilledent/js-framework-comparison)  
81. What is best for image processing? \- Milvus, accessed on November 13, 2025, [https://milvus.io/ai-quick-reference/what-is-best-for-image-processing](https://milvus.io/ai-quick-reference/what-is-best-for-image-processing)  
82. Some interesting Javascript libraries for image processing and computer vision., accessed on November 13, 2025, [https://dev.to/jesusramirezs/some-interesting-javascript-libraries-for-image-processing-and-computer-vision-3al0](https://dev.to/jesusramirezs/some-interesting-javascript-libraries-for-image-processing-and-computer-vision-3al0)  
83. OpenCV support across languages, particularly Javascript, accessed on November 13, 2025, [https://answers.opencv.org/question/217600/opencv-support-across-languages-particularly-javascript/](https://answers.opencv.org/question/217600/opencv-support-across-languages-particularly-javascript/)  
84. Figma Dashboard designs, themes, templates and downloadable graphic elements on Dribbble, accessed on November 13, 2025, [https://dribbble.com/tags/figma-dashboard](https://dribbble.com/tags/figma-dashboard)  
85. Dashboard designs, themes, templates and downloadable graphic elements on Dribbble, accessed on November 13, 2025, [https://dribbble.com/tags/dashboard](https://dribbble.com/tags/dashboard)  
86. Web App designs, themes, templates and downloadable graphic elements on Dribbble, accessed on November 13, 2025, [https://dribbble.com/tags/web-app](https://dribbble.com/tags/web-app)  
87. Project Management Dashboard Templates: Agile, Waterfall & Hybrid \- Mokkup.ai, accessed on November 13, 2025, [https://www.mokkup.ai/blogs/project-management-dashboard-templates-agile-waterfall-hybrid/](https://www.mokkup.ai/blogs/project-management-dashboard-templates-agile-waterfall-hybrid/)  
88. Revolutionising Design Systems: The Future of UI Design using Graphs & Node-based Design | Tokens Studio, accessed on November 13, 2025, [https://tokens.studio/blog/revolutionising-design-systems-the-future-of-ui-design-using-graphs-node-based-design](https://tokens.studio/blog/revolutionising-design-systems-the-future-of-ui-design-using-graphs-node-based-design)  
89. xyflow/awesome-node-based-uis \- GitHub, accessed on November 13, 2025, [https://github.com/xyflow/awesome-node-based-uis](https://github.com/xyflow/awesome-node-based-uis)  
90. I've been designing a project management dashboard and I'm happy with every frame except “Projects”. How can I better design the Projects part of this dashboard? I'm thinking of having a list view instead of a card view. Thank you\! : r/UI\_Design \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/UI\_Design/comments/ys313y/ive\_been\_designing\_a\_project\_management\_dashboard/](https://www.reddit.com/r/UI_Design/comments/ys313y/ive_been_designing_a_project_management_dashboard/)  
91. Dashboard UI designs, themes, templates and downloadable graphic elements on Dribbble, accessed on November 13, 2025, [https://dribbble.com/tags/dashboard-ui](https://dribbble.com/tags/dashboard-ui)  
92. Designing your own node-based visual programming language \- DEV Community, accessed on November 13, 2025, [https://dev.to/cosmomyzrailgorynych/designing-your-own-node-based-visual-programming-language-2mpg](https://dev.to/cosmomyzrailgorynych/designing-your-own-node-based-visual-programming-language-2mpg)  
93. Best practices for node editors : r/userexperience \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/userexperience/comments/1lkf3om/best\_practices\_for\_node\_editors/](https://www.reddit.com/r/userexperience/comments/1lkf3om/best_practices_for_node_editors/)  
94. Making custom right-click context menus for my web-app \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/4495626/making-custom-right-click-context-menus-for-my-web-app](https://stackoverflow.com/questions/4495626/making-custom-right-click-context-menus-for-my-web-app)  
95. Custom Right Click Context Menu in JavaScript \- DEV Community, accessed on November 13, 2025, [https://dev.to/shantanu\_jana/custom-right-click-context-menu-in-javascript-4112](https://dev.to/shantanu_jana/custom-right-click-context-menu-in-javascript-4112)  
96. make slot context menu customizeable · Issue \#122 · jagenjo/litegraph.js \- GitHub, accessed on November 13, 2025, [https://github.com/jagenjo/litegraph.js/issues/122](https://github.com/jagenjo/litegraph.js/issues/122)  
97. Node graph | Grafana documentation, accessed on November 13, 2025, [https://grafana.com/docs/grafana/latest/panels-visualizations/visualizations/node-graph/](https://grafana.com/docs/grafana/latest/panels-visualizations/visualizations/node-graph/)  
98. 4 Steps To Infinitely Flexible Graph Visualization Design \- Cambridge Intelligence, accessed on November 13, 2025, [https://cambridge-intelligence.com/flexible-visualization-design/](https://cambridge-intelligence.com/flexible-visualization-design/)  
99. How to design toggle Buttons (Research-backed Best Practices) \- UXtweak, accessed on November 13, 2025, [https://www.uxtweak.com/research/toggle-button-design/](https://www.uxtweak.com/research/toggle-button-design/)  
100. Toggle button design: the full run through \- Justinmind, accessed on November 13, 2025, [https://www.justinmind.com/ui-design/toggle-button-patterns-examples](https://www.justinmind.com/ui-design/toggle-button-patterns-examples)  
101. litegraph-editor.js, accessed on November 13, 2025, [https://paladium-developpement.github.io/litegraph.js/litegraph-editor.js.html](https://paladium-developpement.github.io/litegraph.js/litegraph-editor.js.html)  
102. graph-data-structure \- NPM, accessed on November 13, 2025, [https://www.npmjs.com/package/graph-data-structure](https://www.npmjs.com/package/graph-data-structure)  
103. Topological Sort \- Graph Analytics & Algorithms \- Ultipa, accessed on November 13, 2025, [https://www.ultipa.com/docs/graph-analytics-algorithms/topological-sort](https://www.ultipa.com/docs/graph-analytics-algorithms/topological-sort)  
104. Topological sorting \- Wikipedia, accessed on November 13, 2025, [https://en.wikipedia.org/wiki/Topological\_sorting](https://en.wikipedia.org/wiki/Topological_sorting)  
105. litegraph.core.js \- GitHub Gist, accessed on November 13, 2025, [https://gist.github.com/qiaoshun8888/99a91169dc518c537c4b53852a995a4c](https://gist.github.com/qiaoshun8888/99a91169dc518c537c4b53852a995a4c)  
106. LiteGraph Example / j.carson \- Observable, accessed on November 13, 2025, [https://observablehq.com/@jerdak/litegraph-example](https://observablehq.com/@jerdak/litegraph-example)  
107. Signal-First Architectures: Rethinking Front-End Reactivity \- arXiv, accessed on November 13, 2025, [https://arxiv.org/html/2506.13815v1](https://arxiv.org/html/2506.13815v1)  
108. Appendix: How Does the Reactive System Work? \- Leptos Book, accessed on November 13, 2025, [https://book.leptos.dev/appendix\_reactive\_graph.html](https://book.leptos.dev/appendix_reactive_graph.html)  
109. Super Charging Fine-Grained Reactive Performance \- DEV Community, accessed on November 13, 2025, [https://dev.to/milomg/super-charging-fine-grained-reactive-performance-47ph](https://dev.to/milomg/super-charging-fine-grained-reactive-performance-47ph)  
110. Check if state is dirty or clean in React \- javascript \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/54178618/check-if-state-is-dirty-or-clean-in-react](https://stackoverflow.com/questions/54178618/check-if-state-is-dirty-or-clean-in-react)  
111. ../src/litegraph.js \- killtube.org, accessed on November 13, 2025, [https://killtube.org/downloads/cod2online/litegraph/doc/files/..\_src\_litegraph.js.html](https://killtube.org/downloads/cod2online/litegraph/doc/files/.._src_litegraph.js.html)  
112. LiteGraph Example / j.carson \- Observable, accessed on November 13, 2025, [https://observablehq.com/@jerdak/litegraph-example-2](https://observablehq.com/@jerdak/litegraph-example-2)  
113. Drawing a Perfect Grid on the Canvas \- KIRUPA, accessed on November 13, 2025, [https://www.kirupa.com/canvas/drawing\_perfect\_grid.htm](https://www.kirupa.com/canvas/drawing_perfect_grid.htm)  
114. How to fill html5 canvas grid squares with image? \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/55700438/how-to-fill-html5-canvas-grid-squares-with-image](https://stackoverflow.com/questions/55700438/how-to-fill-html5-canvas-grid-squares-with-image)  
115. Home | Cropper.js, accessed on November 13, 2025, [https://fengyuanchen.github.io/cropperjs/](https://fengyuanchen.github.io/cropperjs/)  
116. javascript \- Image Crop Library for desktop and touch devices \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/21896485/image-crop-library-for-desktop-and-touch-devices](https://stackoverflow.com/questions/21896485/image-crop-library-for-desktop-and-touch-devices)  
117. 8 Free JavaScript Image Cropping Scripts & Plugins \- Web Designer Depot, accessed on November 13, 2025, [https://webdesignerdepot.com/8-free-javascript-image-cropping-scripts-and-plugins/](https://webdesignerdepot.com/8-free-javascript-image-cropping-scripts-and-plugins/)  
118. 10 Best Image Croppers In jQuery And Vanilla JavaScript (2025 Update), accessed on November 13, 2025, [https://www.jqueryscript.net/blog/best-image-croppers.html](https://www.jqueryscript.net/blog/best-image-croppers.html)  
119. Draw a grid on an HTML 5 canvas element \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/11735856/draw-a-grid-on-an-html-5-canvas-element](https://stackoverflow.com/questions/11735856/draw-a-grid-on-an-html-5-canvas-element)  
120. Subgraph comparison with group nodes : r/comfyui \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/comfyui/comments/1msvw33/subgraph\_comparison\_with\_group\_nodes/](https://www.reddit.com/r/comfyui/comments/1msvw33/subgraph_comparison_with_group_nodes/)  
121. Feature: DOCKING · Issue \#411 · jagenjo/litegraph.js \- GitHub, accessed on November 13, 2025, [https://github.com/jagenjo/litegraph.js/issues/411](https://github.com/jagenjo/litegraph.js/issues/411)  
122. litegraph.js/ at master · jagenjo/litegraph.js · GitHub, accessed on November 13, 2025, [https://github.com/jagenjo/litegraph.js?files=1](https://github.com/jagenjo/litegraph.js?files=1)  
123. LGraph Class, accessed on November 13, 2025, [https://tamats.com/projects/litegraph/doc/classes/LGraph.html](https://tamats.com/projects/litegraph/doc/classes/LGraph.html)  
124. How to empty the default node？ \#346 \- jagenjo/litegraph.js \- GitHub, accessed on November 13, 2025, [https://github.com/jagenjo/litegraph.js/issues/346](https://github.com/jagenjo/litegraph.js/issues/346)  
125. LiteGraph- Dynamic Inputs and Outputs\! \- YouTube, accessed on November 13, 2025, [https://www.youtube.com/watch?v=76pfv9-2A-c](https://www.youtube.com/watch?v=76pfv9-2A-c)  
126. JavaScript Security: Best Practices to Protect Your Website from Modern Threats \- Spider AF, accessed on November 13, 2025, [https://spideraf.com/articles/javascript-security-best-practices-to-protect-your-website-from-modern-threats](https://spideraf.com/articles/javascript-security-best-practices-to-protect-your-website-from-modern-threats)  
127. Website security \- Learn web development | MDN, accessed on November 13, 2025, [https://developer.mozilla.org/en-US/docs/Learn\_web\_development/Extensions/Server-side/First\_steps/Website\_security](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Website_security)  
128. Why is it dangerous to render user-generated HTML or Javascript? \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/19603097/why-is-it-dangerous-to-render-user-generated-html-or-javascript](https://stackoverflow.com/questions/19603097/why-is-it-dangerous-to-render-user-generated-html-or-javascript)  
129. The perils of JavaScript: How we've broken the internet's security \- Pluralsight, accessed on November 13, 2025, [https://www.pluralsight.com/resources/blog/cybersecurity/perils-javascript-security](https://www.pluralsight.com/resources/blog/cybersecurity/perils-javascript-security)  
130. Security risks of user generated HTML?, accessed on November 13, 2025, [https://security.stackexchange.com/questions/220447/security-risks-of-user-generated-html](https://security.stackexchange.com/questions/220447/security-risks-of-user-generated-html)  
131. How to securely load user genereated Javascript code from IFrame into my website?, accessed on November 13, 2025, [https://security.stackexchange.com/questions/280141/how-to-securely-load-user-genereated-javascript-code-from-iframe-into-my-website](https://security.stackexchange.com/questions/280141/how-to-securely-load-user-genereated-javascript-code-from-iframe-into-my-website)  
132. A Deep Dive into JavaScript Sandboxing | by Leapcell \- Medium, accessed on November 13, 2025, [https://leapcell.medium.com/a-deep-dive-into-javascript-sandboxing-bbb0773a8633](https://leapcell.medium.com/a-deep-dive-into-javascript-sandboxing-bbb0773a8633)  
133. Security Issues for allowing users to add own JavaScript to your site? \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/21218857/security-issues-for-allowing-users-to-add-own-javascript-to-your-site](https://stackoverflow.com/questions/21218857/security-issues-for-allowing-users-to-add-own-javascript-to-your-site)  
134. How to build a plugin system on the web and also sleep well at night | Hacker News, accessed on November 13, 2025, [https://news.ycombinator.com/item?id=20770105](https://news.ycombinator.com/item?id=20770105)  
135. Are web workers a secure way to sandbox untrusted javascript code \- Stack Overflow, accessed on November 13, 2025, [https://stackoverflow.com/questions/16600607/are-web-workers-a-secure-way-to-sandbox-untrusted-javascript-code](https://stackoverflow.com/questions/16600607/are-web-workers-a-secure-way-to-sandbox-untrusted-javascript-code)  
136. \[AskJS\] How to sandbox a plugin within a website : r/javascript \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/javascript/comments/1c0xmwv/askjs\_how\_to\_sandbox\_a\_plugin\_within\_a\_website/](https://www.reddit.com/r/javascript/comments/1c0xmwv/askjs_how_to_sandbox_a_plugin_within_a_website/)  
137. Working with the npm registry \- GitHub Docs, accessed on November 13, 2025, [https://docs.github.com/packages/working-with-a-github-packages-registry/working-with-the-npm-registry](https://docs.github.com/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)  
138. Working with a GitHub Packages registry, accessed on November 13, 2025, [https://docs.github.com/en/packages/working-with-a-github-packages-registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry)  
139. Cross-scripting content in different security sandboxes \- AIR SDK, accessed on November 13, 2025, [https://airsdk.dev/docs/development/html-content-in-air/programming-html-and-javascript-in-air/cross-scripting-content-in-different-security-sandboxes](https://airsdk.dev/docs/development/html-content-in-air/programming-html-and-javascript-in-air/cross-scripting-content-in-different-security-sandboxes)  
140. How to Design a Plugin-Based Architecture in React for Modular Systems? \- Reddit, accessed on November 13, 2025, [https://www.reddit.com/r/reactjs/comments/1hmk30p/how\_to\_design\_a\_pluginbased\_architecture\_in\_react/](https://www.reddit.com/r/reactjs/comments/1hmk30p/how_to_design_a_pluginbased_architecture_in_react/)