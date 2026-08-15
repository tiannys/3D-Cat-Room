import { describe, it, expect } from 'vitest';
import { KeyboardManager } from '../../src/input/keyboardManager';

describe('KeyboardManager physical input tracking', () => {
  const createMockKeyEvent = (key: string, code: string): any => ({
    key,
    code,
    preventDefault: () => {}
  });

  it('tracks key presses and consumes edge presses', () => {
    const km = new KeyboardManager();

    // Trigger keydown
    (km as any).handleKeyDown(createMockKeyEvent('w', 'KeyW'));
    expect(km.isKeyDown('w')).toBe(true);
    expect(km.isKeyDown('KeyW')).toBe(true);
    expect(km.consumeKeyPress('w')).toBe(true);
    expect(km.consumeKeyPress('w')).toBe(false); // Consumed

    // Trigger keyup
    (km as any).handleKeyUp(createMockKeyEvent('w', 'KeyW'));
    expect(km.isKeyDown('w')).toBe(false);
  });

  it('handles blur and clears keys', () => {
    const km = new KeyboardManager();
    (km as any).handleKeyDown(createMockKeyEvent('a', 'KeyA'));
    expect(km.isKeyDown('a')).toBe(true);

    (km as any).handleBlur();
    expect(km.isKeyDown('a')).toBe(false);
  });

  it('clears frame keys', () => {
    const km = new KeyboardManager();
    (km as any).handleKeyDown(createMockKeyEvent('m', 'KeyM'));
    km.clearFrameKeys();
    expect(km.consumeKeyPress('m')).toBe(false);
  });
});
