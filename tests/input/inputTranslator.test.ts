import { describe, it, expect, vi } from 'vitest';
import { KeyboardManager } from '../../src/input/keyboardManager';
import { sampleInputCommands, createEmptyInputCommands } from '../../src/input/inputTranslator';

describe('Input Translator Subsystem', () => {
  it('creates empty input commands', () => {
    const empty = createEmptyInputCommands();
    expect(empty.moveForward).toBe(false);
    expect(empty.moveBackward).toBe(false);
    expect(empty.turnLeft).toBe(false);
    expect(empty.turnRight).toBe(false);
    expect(empty.toggleModeRequested).toBe(false);
    expect(empty.resetPositionRequested).toBe(false);
  });

  it('maps WASD and arrow keys to movement commands', () => {
    const keyboard = new KeyboardManager();
    const isKeyDownSpy = vi.spyOn(keyboard, 'isKeyDown').mockImplementation((key) => {
      return key === 'w' || key === 'keya';
    });

    const commands = sampleInputCommands(keyboard);
    expect(commands.moveForward).toBe(true);
    expect(commands.turnLeft).toBe(true);
    expect(commands.moveBackward).toBe(false);
    expect(commands.turnRight).toBe(false);

    isKeyDownSpy.mockRestore();
  });

  it('suppresses keyboard input when modal is open', () => {
    const keyboard = new KeyboardManager();
    keyboard.setModalOpen(true);
    expect(keyboard.isKeyDown('w')).toBe(false);
    expect(keyboard.consumeKeyPress('m')).toBe(false);
  });
});
