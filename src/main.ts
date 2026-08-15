import { PRNG } from './math/prng';
import { createInitialWorldState, resetCatInWorldState, setWorldControlMode } from './world/worldState';
import { CatController } from './ai/catController';
import { SimulationLoop } from './world/simulationLoop';
import { KeyboardManager } from './input/keyboardManager';
import { sampleInputCommands } from './input/inputTranslator';
import { SceneManager } from './graphics/sceneManager';
import { isWebGLAvailable } from './graphics/renderer';
import { UIOverlay } from './ui/overlay';
import { A11yAnnouncer } from './ui/a11yAnnouncer';
import { ControlsModal } from './ui/modal';
import { LoadingScreen } from './ui/loadingScreen';
import { TelemetryView } from './ui/telemetryView';
import type { CameraMode } from './types/graphics';
import type { CatBehaviorState, ControlMode } from './types/simulation';

function initApp(): void {
  const loadingScreen = new LoadingScreen('status-container');
  loadingScreen.show('Preparing 3D environment and assets...');

  // 1. WebGL Support Verification
  if (!isWebGLAvailable()) {
    loadingScreen.showError(
      'Your browser or device does not currently support WebGL graphics rendering.'
    );
    return;
  }

  const canvasContainer = document.getElementById('canvas-container');
  if (!canvasContainer) {
    loadingScreen.showError('Canvas container element (#canvas-container) was not found in DOM.');
    return;
  }

  // 2. Core Domain State & AI Initializers
  loadingScreen.setStatus('Generating procedural textures and room layout...');
  const prng = new PRNG(Date.now());
  const worldState = createInitialWorldState();
  const catController = new CatController(prng);
  const announcer = new A11yAnnouncer('a11y-announcements');

  // 3. Input Manager
  const keyboard = new KeyboardManager();
  keyboard.start();

  // 4. Graphics Scene Manager
  loadingScreen.setStatus('Constructing 3D furnishings and cat animation rig...');
  let sceneManager: SceneManager;
  try {
    sceneManager = new SceneManager({
      container: canvasContainer,
      worldState,
      onWebGLError: (err) => {
        loadingScreen.showError(err);
      }
    });
  } catch (err: any) {
    loadingScreen.showError(err?.message || 'Failed to initialize Three.js scene.');
    return;
  }

  // 5. Help Modal Dialog
  const helpModal = new ControlsModal({
    onClose: () => {
      keyboard.setModalOpen(false);
    }
  });

  // 6. UI Overlay & Telemetry
  let telemetryView: TelemetryView | null = null;

  const toggleControlMode = (): void => {
    const newMode: ControlMode = worldState.controlMode === 'autonomous' ? 'manual' : 'autonomous';
    setWorldControlMode(worldState, newMode);
    overlay.updateMode(newMode);
    if (newMode === 'manual') {
      announcer.announce('Manual control mode activated. Use WASD or arrow keys to steer the cat.');
    } else {
      announcer.announce('Autonomous roaming mode activated. Cat is exploring on its own.');
    }
  };

  const resetCatPosition = (): void => {
    resetCatInWorldState(worldState);
    announcer.announce('Cat position reset to room center.');
  };

  const selectCameraMode = (mode: CameraMode): void => {
    sceneManager.setCameraMode(mode);
    overlay.updateCameraMode(mode);
    announcer.announce(`Camera perspective switched to ${mode} mode.`);
  };

  const openHelp = (): void => {
    keyboard.setModalOpen(true);
    helpModal.show();
    announcer.announce('Help modal opened.');
  };

  const overlay = new UIOverlay({
    onToggleMode: toggleControlMode,
    onSelectCameraMode: selectCameraMode,
    onResetCat: resetCatPosition,
    onOpenHelp: openHelp,
    onToggleTelemetry: () => {
      telemetryView?.toggle();
    }
  });

  telemetryView = new TelemetryView();

  // 7. Global Keyboard Shortcut Listeners for H, C, T
  window.addEventListener('keydown', (e) => {
    if (keyboard.isKeyDown('h') || e.key === 'h' || e.key === 'H') {
      if (!document.getElementById('modal-backdrop')) {
        openHelp();
      }
    } else if (e.key === 'c' || e.key === 'C') {
      const currentMode = sceneManager.getCameraMode();
      const modes: CameraMode[] = ['free', 'follow', 'topdown'];
      const nextIdx = (modes.indexOf(currentMode) + 1) % modes.length;
      selectCameraMode(modes[nextIdx]);
    } else if (e.key === 't' || e.key === 'T') {
      telemetryView?.toggle();
    }
  });

  // Track previous behavior state for meaningful screen reader updates
  let prevBehavior: CatBehaviorState = worldState.cat.behaviorState;
  let lastFrameTime = performance.now();

  // 8. Fixed Timestep Simulation & Render Loop
  const simLoop = new SimulationLoop(
    (dt) => {
      // 1. Sample input
      const input = sampleInputCommands(keyboard);

      if (input.toggleModeRequested) {
        toggleControlMode();
      }
      if (input.resetPositionRequested) {
        resetCatPosition();
      }

      // 2. Step physics & AI
      catController.update(worldState, input, dt);

      // 3. Screen reader announcements on major state changes
      if (worldState.controlMode === 'autonomous') {
        const currentBehavior = worldState.cat.behaviorState;
        if (currentBehavior !== prevBehavior) {
          prevBehavior = currentBehavior;
          if (currentBehavior === 'pausing') {
            announcer.announce('Cat paused to look around.');
          } else if (currentBehavior === 'avoiding_obstacle') {
            announcer.announce('Cat is steering around an obstacle.');
          }
        }
      }
    },
    () => {
      const now = performance.now();
      const frameDeltaSec = (now - lastFrameTime) / 1000;
      lastFrameTime = now;

      telemetryView?.recordFrame(frameDeltaSec);
      sceneManager.update(worldState, frameDeltaSec);
      telemetryView?.update(worldState);
    }
  );

  // 9. Window Resize
  window.addEventListener('resize', () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    sceneManager.resize(width, height);
  });

  // 10. Start simulation and fade out loading screen
  simLoop.start();
  announcer.announce('3D Interactive Cat Room loaded and ready.');

  setTimeout(() => {
    loadingScreen.hide();
  }, 400);
}

// Start application when DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
}
