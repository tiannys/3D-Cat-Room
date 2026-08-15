import type { WorldState } from '../types/simulation';

export class TelemetryView {
  private container: HTMLElement | null = null;
  private isVisible = true;
  private lastUpdate = 0;
  private fpsHistory: number[] = [];
  private currentFps = 60;

  // DOM value element references
  private fpsValEl!: HTMLElement | null;
  private stateValEl!: HTMLElement | null;
  private speedValEl!: HTMLElement | null;
  private posValEl!: HTMLElement | null;
  private headingValEl!: HTMLElement | null;

  constructor() {
    this.createDom();
  }

  private createDom(): void {
    const parent = document.getElementById('ui-overlay');
    if (!parent) return;

    this.container = document.createElement('div');
    this.container.className = 'telemetry-card ui-interactive';
    this.container.id = 'telemetry-card';
    this.container.innerHTML = `
      <div class="telemetry-title">Live Telemetry</div>
      <div class="telemetry-row">
        <span class="telemetry-label">Performance:</span>
        <span class="telemetry-val" id="tel-fps">60 FPS</span>
      </div>
      <div class="telemetry-row">
        <span class="telemetry-label">Cat State:</span>
        <span class="telemetry-val" id="tel-state" style="text-transform: capitalize;">Idle</span>
      </div>
      <div class="telemetry-row">
        <span class="telemetry-label">Speed:</span>
        <span class="telemetry-val" id="tel-speed">0.0 m/s</span>
      </div>
      <div class="telemetry-row">
        <span class="telemetry-label">Position (X, Z):</span>
        <span class="telemetry-val" id="tel-pos">(0.0, 1.5)</span>
      </div>
      <div class="telemetry-row">
        <span class="telemetry-label">Heading:</span>
        <span class="telemetry-val" id="tel-heading">0&deg;</span>
      </div>
    `;

    parent.appendChild(this.container);

    this.fpsValEl = document.getElementById('tel-fps');
    this.stateValEl = document.getElementById('tel-state');
    this.speedValEl = document.getElementById('tel-speed');
    this.posValEl = document.getElementById('tel-pos');
    this.headingValEl = document.getElementById('tel-heading');
  }

  public toggle(): boolean {
    this.isVisible = !this.isVisible;
    if (this.container) {
      this.container.style.display = this.isVisible ? 'flex' : 'none';
    }
    return this.isVisible;
  }

  public recordFrame(deltaSec: number): void {
    if (deltaSec > 0) {
      const instantFps = 1 / deltaSec;
      this.fpsHistory.push(instantFps);
      if (this.fpsHistory.length > 20) {
        this.fpsHistory.shift();
      }
      const sum = this.fpsHistory.reduce((a, b) => a + b, 0);
      this.currentFps = Math.round(sum / this.fpsHistory.length);
    }
  }

  public update(worldState: WorldState): void {
    if (!this.isVisible) return;

    const now = performance.now();
    // Throttle DOM updates to 10 Hz (100ms)
    if (now - this.lastUpdate < 100) return;
    this.lastUpdate = now;

    const cat = worldState.cat;

    if (this.fpsValEl) {
      this.fpsValEl.textContent = `${Math.min(60, this.currentFps)} FPS`;
    }
    if (this.stateValEl) {
      const stateName = cat.behaviorState.replace('_', ' ');
      this.stateValEl.textContent = stateName;
    }
    if (this.speedValEl) {
      this.speedValEl.textContent = `${cat.speed.toFixed(2)} m/s`;
    }
    if (this.posValEl) {
      this.posValEl.textContent = `(${cat.position.x.toFixed(1)}, ${cat.position.z.toFixed(1)})`;
    }
    if (this.headingValEl) {
      const deg = Math.round(((cat.heading * 180) / Math.PI) % 360);
      const normalizedDeg = deg < 0 ? deg + 360 : deg;
      this.headingValEl.innerHTML = `${normalizedDeg}&deg;`;
    }
  }
}
