import { describe, it, expect } from 'vitest';
import { FIXED_TIMESTEP, MAX_FRAME_DELTA, SimulationLoop } from '../../src/world/simulationLoop';

describe('Fixed 60Hz Simulation Loop', () => {
  it('executes exact number of ticks for elapsed time', () => {
    let tickCount = 0;
    const loop = new SimulationLoop((dt) => {
      expect(dt).toBeCloseTo(FIXED_TIMESTEP);
      tickCount++;
    });

    // Advance by exactly 1 second with clamp disabled for test
    const result = loop.advanceTime(1.0, false);
    expect(result.ticksExecuted).toBe(60);
    expect(tickCount).toBe(60);
    expect(loop.getSimTime()).toBeCloseTo(1.0);
    expect(loop.getTickCount()).toBe(60);
  });

  it('accumulates sub-tick deltas without dropping time', () => {
    let tickCount = 0;
    const loop = new SimulationLoop(() => {
      tickCount++;
    });

    // Advance by half a tick
    const r1 = loop.advanceTime(FIXED_TIMESTEP / 2);
    expect(r1.ticksExecuted).toBe(0);
    expect(r1.alpha).toBeCloseTo(0.5);

    // Advance by another half a tick
    const r2 = loop.advanceTime(FIXED_TIMESTEP / 2);
    expect(r2.ticksExecuted).toBe(1);
    expect(r2.alpha).toBeCloseTo(0);
    expect(tickCount).toBe(1);
  });

  it('clamps large deltas during tab backgrounding to avoid death spiral', () => {
    let tickCount = 0;
    const loop = new SimulationLoop(() => {
      tickCount++;
    });

    // Advance by 10 seconds (simulating tab inactive for long time with default clamping enabled)
    const r = loop.advanceTime(10.0, true);
    // MAX_FRAME_DELTA is 0.1s, so 6 ticks executed
    expect(r.ticksExecuted).toBe(Math.floor(MAX_FRAME_DELTA / FIXED_TIMESTEP));
    expect(tickCount).toBe(6);
  });

  it('resets state and reports isRunning status', () => {
    const loop = new SimulationLoop(() => {});
    expect(loop.isRunning()).toBe(false);

    loop.advanceTime(0.5);
    expect(loop.getSimTime()).toBeGreaterThan(0);

    loop.reset();
    expect(loop.getSimTime()).toBe(0);
    expect(loop.getTickCount()).toBe(0);

    loop.stop();
    expect(loop.isRunning()).toBe(false);
  });
});
