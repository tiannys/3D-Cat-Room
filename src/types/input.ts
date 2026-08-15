export interface InputCommands {
  moveForward: boolean;
  moveBackward: boolean;
  turnLeft: boolean;
  turnRight: boolean;
  toggleModeRequested: boolean;
  resetPositionRequested: boolean;
}

export type ActionName = 
  | 'moveForward'
  | 'moveBackward'
  | 'turnLeft'
  | 'turnRight'
  | 'toggleMode'
  | 'resetCat'
  | 'cycleCamera'
  | 'toggleHelp'
  | 'toggleTelemetry';

export interface KeyBindingMap {
  [action: string]: string[];
}
