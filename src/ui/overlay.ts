import type { CameraMode } from '../types/graphics';
import type { ControlMode } from '../types/simulation';

export interface UIOverlayCallbacks {
  onToggleMode: () => void;
  onSelectCameraMode: (mode: CameraMode) => void;
  onResetCat: () => void;
  onOpenHelp: () => void;
  onToggleTelemetry: () => void;
}

export class UIOverlay {
  private container: HTMLElement | null = null;
  private modeBadgeEl!: HTMLElement | null;
  private modeBtnEl!: HTMLElement | null;
  private cameraButtons: { [mode in CameraMode]?: HTMLElement } = {};

  constructor(private readonly callbacks: UIOverlayCallbacks) {
    this.createDom();
  }

  private createDom(): void {
    this.container = document.getElementById('ui-overlay');
    if (!this.container) return;

    this.container.innerHTML = `
      <!-- Header Bar -->
      <header class="overlay-header ui-interactive">
        <div class="brand-section">
          <div class="brand-icon" aria-hidden="true">🐾</div>
          <div class="brand-title-group">
            <h1>Interactive Cat Room</h1>
            <p>3D Living Space Simulation</p>
          </div>
        </div>

        <div id="mode-badge" class="mode-badge autonomous" role="status" aria-label="Current Mode: Autonomous Roaming">
          <span class="mode-badge-indicator" aria-hidden="true"></span>
          <span id="mode-badge-text">Autonomous Roaming</span>
        </div>

        <div class="header-actions">
          <button id="btn-stats" class="btn-icon" aria-label="Toggle live telemetry statistics" title="Toggle Stats (T)">
            📊
          </button>
          <button id="btn-help" class="btn-icon" aria-label="View keyboard navigation and help guide" title="Controls Guide (H)">
            ❓
          </button>
        </div>
      </header>

      <!-- Bottom Controls Toolbar -->
      <nav class="overlay-toolbar ui-interactive" aria-label="Simulation Controls">
        <button id="btn-mode-toggle" class="btn-primary-action" aria-label="Toggle between Autonomous and Manual mode">
          <span>Toggle Mode</span>
          <span class="hotkey-tag">M</span>
        </button>

        <div class="button-group" role="group" aria-label="Camera Perspectives">
          <button id="cam-btn-free" class="active" aria-label="Free Orbit Camera">
            <span>Free Orbit</span>
          </button>
          <button id="cam-btn-follow" aria-label="Follow Cat Camera">
            <span>Follow Cat</span>
          </button>
          <button id="cam-btn-topdown" aria-label="Top-Down Overview Camera">
            <span>Top-Down</span>
          </button>
        </div>

        <button id="btn-reset-cat" aria-label="Reset Cat Position to Center">
          <span>Reset Cat</span>
          <span class="hotkey-tag">R</span>
        </button>
      </nav>
    `;

    this.modeBadgeEl = document.getElementById('mode-badge');
    this.modeBtnEl = document.getElementById('btn-mode-toggle');

    this.cameraButtons = {
      free: document.getElementById('cam-btn-free') || undefined,
      follow: document.getElementById('cam-btn-follow') || undefined,
      topdown: document.getElementById('cam-btn-topdown') || undefined
    };

    // Attach click listeners
    this.modeBtnEl?.addEventListener('click', () => this.callbacks.onToggleMode());
    document.getElementById('btn-reset-cat')?.addEventListener('click', () => this.callbacks.onResetCat());
    document.getElementById('btn-help')?.addEventListener('click', () => this.callbacks.onOpenHelp());
    document.getElementById('btn-stats')?.addEventListener('click', () => this.callbacks.onToggleTelemetry());

    this.cameraButtons.free?.addEventListener('click', () => {
      this.callbacks.onSelectCameraMode('free');
    });
    this.cameraButtons.follow?.addEventListener('click', () => {
      this.callbacks.onSelectCameraMode('follow');
    });
    this.cameraButtons.topdown?.addEventListener('click', () => {
      this.callbacks.onSelectCameraMode('topdown');
    });
  }

  public updateMode(mode: ControlMode): void {
    if (!this.modeBadgeEl || !this.modeBtnEl) return;

    const badgeTextEl = document.getElementById('mode-badge-text');

    if (mode === 'autonomous') {
      this.modeBadgeEl.className = 'mode-badge autonomous';
      if (badgeTextEl) badgeTextEl.textContent = 'Autonomous Roaming';
      this.modeBadgeEl.setAttribute('aria-label', 'Current Mode: Autonomous Roaming');
    } else {
      this.modeBadgeEl.className = 'mode-badge manual';
      if (badgeTextEl) badgeTextEl.textContent = 'Manual WASD Steering';
      this.modeBadgeEl.setAttribute('aria-label', 'Current Mode: Manual WASD Steering');
    }
  }

  public updateCameraMode(activeMode: CameraMode): void {
    for (const [modeKey, btn] of Object.entries(this.cameraButtons)) {
      if (btn) {
        if (modeKey === activeMode) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      }
    }
  }
}
