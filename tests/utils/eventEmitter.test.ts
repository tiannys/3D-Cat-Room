import { describe, it, expect, vi } from 'vitest';
import { EventEmitter } from '../../src/utils/eventEmitter';

describe('Typed EventEmitter Utility', () => {
  interface TestEvents {
    ping: { message: string };
    score: { value: number };
  }

  it('subscribes to and emits events', () => {
    const emitter = new EventEmitter<TestEvents>();
    const fn = vi.fn();

    emitter.on('ping', fn);
    emitter.emit('ping', { message: 'hello' });

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith({ message: 'hello' });
  });

  it('unsubscribes using the returned unsubscribe function', () => {
    const emitter = new EventEmitter<TestEvents>();
    const fn = vi.fn();

    const unsub = emitter.on('score', fn);
    emitter.emit('score', { value: 100 });
    expect(fn).toHaveBeenCalledTimes(1);

    unsub();
    emitter.emit('score', { value: 200 });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('clears all listeners', () => {
    const emitter = new EventEmitter<TestEvents>();
    const fn = vi.fn();

    emitter.on('ping', fn);
    emitter.clear();
    emitter.emit('ping', { message: 'hello' });

    expect(fn).not.toHaveBeenCalled();
  });
});
