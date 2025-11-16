declare module 'workerpool' {
  export interface WorkerPool {
    exec(method: string, params: any[]): Promise<any>
    terminate(): Promise<void>
  }

  export interface PoolOptions {
    maxWorkers?: number
  }

  export function pool(script: string | URL, options?: PoolOptions): WorkerPool

  export function worker(methods: Record<string, Function>): void
}

