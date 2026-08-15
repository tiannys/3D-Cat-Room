import * as THREE from 'three';

export interface RendererOptions {
  container: HTMLElement;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export class GraphicsRenderer {
  public readonly renderer: THREE.WebGLRenderer;
  private resizeObserver: ResizeObserver | null = null;
  private isDisposed = false;

  constructor(private readonly options: RendererOptions) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.renderer.setPixelRatio(dpr);

    const width = options.container.clientWidth || window.innerWidth || 800;
    const height = options.container.clientHeight || window.innerHeight || 600;
    this.renderer.setSize(width, height);

    this.options.container.appendChild(this.renderer.domElement);

    this.setupContextLoss();
    this.setupResizeObserver();
  }

  public setSize(width: number, height: number): void {
    if (this.isDisposed) return;
    this.renderer.setSize(width, height);
  }

  public getDomElement(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  public render(scene: THREE.Scene, camera: THREE.Camera): void {
    if (this.isDisposed) return;
    this.renderer.render(scene, camera);
  }

  public getRenderStats(): { drawCalls: number; triangles: number; geometries: number; textures: number } {
    return {
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures
    };
  }

  private setupResizeObserver(): void {
    if (typeof ResizeObserver === 'undefined') return;

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          this.setSize(width, height);
        }
      }
    });

    this.resizeObserver.observe(this.options.container);
  }

  private setupContextLoss(): void {
    const canvas = this.renderer.domElement;

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      console.warn('WebGL context lost');
      this.options.onContextLost?.();
    });

    canvas.addEventListener('webglcontextrestored', () => {
      console.info('WebGL context restored');
      this.options.onContextRestored?.();
    });
  }

  public dispose(): void {
    this.isDisposed = true;
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}
