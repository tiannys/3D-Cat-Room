import type { InputCommands } from '../types/input';
import type { KeyboardManager } from './keyboardManager';

export function createEmptyInputCommands(): InputCommands {
  return {
    moveForward: false,
    moveBackward: false,
    turnLeft: false,
    turnRight: false,
    toggleModeRequested: false,
    resetPositionRequested: false
  };
}

export function sampleInputCommands(keyboard: KeyboardManager): InputCommands {
  const moveForward = keyboard.isKeyDown('w') || keyboard.isKeyDown('keyw') || keyboard.isKeyDown('arrowup');
  const moveBackward = keyboard.isKeyDown('s') || keyboard.isKeyDown('keys') || keyboard.isKeyDown('arrowdown');
  const turnLeft = keyboard.isKeyDown('a') || keyboard.isKeyDown('keya') || keyboard.isKeyDown('arrowleft');
  const turnRight = keyboard.isKeyDown('d') || keyboard.isKeyDown('keyd') || keyboard.isKeyDown('arrowright');

  const toggleModeRequested = keyboard.consumeKeyPress('m') || keyboard.consumeKeyPress('keym');
  const resetPositionRequested = keyboard.consumeKeyPress('r') || keyboard.consumeKeyPress('keyr');

  return {
    moveForward,
    moveBackward,
    turnLeft,
    turnRight,
    toggleModeRequested,
    resetPositionRequested
  };
}
