// WebGPU type definitions
interface GPUAdapter {
  requestDevice(): Promise<GPUDevice>
}

interface GPUDevice {
  // Placeholder - actual WebGPU types would be more comprehensive
}

interface Navigator {
  gpu?: {
    requestAdapter(): Promise<GPUAdapter | null>
  }
}

