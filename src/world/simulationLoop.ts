export const FIXED_TIMESTEP = 1 / 60; // 60 Hz (16.666ms)
export const MAX_FRAME_DELTA = 0.1; // 100ms clamp
const EPSILON = 1e-7;

export class SimulationLoop {
  private accumulator = 0;
  private lastTime = 0;
  private running = false;
  private simTime = 0;
  private tickCount = 0;
  private animationFrameId: number | null = null;

  constructor(
    private readonly onTick: (dt: number) => void,
    private readonly onRender?: (alpha: number) => void
  ) {}

  /**
   * Advances the simulation by delta seconds.
   * @param deltaTimeSeconds Elapsed seconds.
   * @param clampMaxDelta Whether to clamp large frame spikes to MAX_FRAME_DELTA (defaults to true).
   */
  public advanceTime(deltaTimeSeconds: number, clampMaxDelta = true): { ticksExecuted: number; alpha: number } {
    const clampedDelta = clampMaxDelta
      ? Math.min(Math.max(0, deltaTimeSeconds), MAX_FRAME_DELTA)
      : Math.max(0, deltaTimeSeconds);
    this.accumulator += clampedDelta;

    let ticksExecuted = 0;
    while (this.accumulator >= FIXED_TIMESTEP - EPSILON) {
      this.onTick(FIXED_TIMESTEP);
      this.simTime += FIXED_TIMESTEP;
      this.tickCount++;
      this.accumulator -= FIXED_TIMESTEP;
      ticksExecuted++;
    }

    if (this.accumulator < 0) {
      this.accumulator = 0;
    }

    const alpha = Math.max(0, Math.min(1, this.accumulator / FIXED_TIMESTEP));
    return { ticksExecuted, alpha };
  }

  /**
   * Starts the browser requestAnimationFrame loop.
   */
  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();

    const loop = (currentTime: number) => {
      if (!this.running) return;

      const deltaMs = currentTime - this.lastTime;
      this.lastTime = currentTime;
      const deltaSec = deltaMs / 1000;

      const { alpha } = this.advanceTime(deltaSec, true);

      if (this.onRender) {
        this.onRender(alpha);
      }

      this.animationFrameId = requestAnimationFrame(loop);
    };

    this.animationFrameId = requestAnimationFrame(loop);
  }

  /**
   * Stops the loop.
   */
  public stop(): void {
    this.running = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public isRunning(): boolean {
    return this.running;
  }

  public getSimTime(): number {
    return this.simTime;
  }

  public getTickCount(): number {
    return this.tickCount;
  }

  public reset(): void {
    this.accumulator = 0;
    this.simTime = 0;
    this.tickCount = 0;
    this.lastTime = performance.now();
  }
}
