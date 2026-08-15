export class LoadingScreen {
  private container: HTMLElement | null = null;
  private screenEl: HTMLElement | null = null;
  private msgEl: HTMLElement | null = null;

  constructor(containerId = 'status-container') {
    if (typeof document !== 'undefined') {
      this.container = document.getElementById(containerId);
    }
  }

  public show(initialMessage = 'Setting up 3D Room...'): void {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="loading-screen" id="loading-screen" role="progressbar" aria-label="Loading interactive 3D cat room">
        <div class="loading-spinner"></div>
        <div class="loading-title">Interactive Cat Room</div>
        <div class="loading-msg" id="loading-msg">${initialMessage}</div>
      </div>
    `;

    this.screenEl = document.getElementById('loading-screen');
    this.msgEl = document.getElementById('loading-msg');
  }

  public setStatus(message: string): void {
    if (this.msgEl) {
      this.msgEl.textContent = message;
    }
  }

  public hide(): void {
    if (!this.screenEl) return;
    this.screenEl.classList.add('fade-out');
    setTimeout(() => {
      if (this.container) {
        this.container.innerHTML = '';
      }
    }, 550);
  }

  public showError(message: string, onRetry?: () => void): void {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="loading-screen" style="opacity: 1;">
        <div class="error-card" role="alert">
          <div class="error-icon">⚠️</div>
          <div class="error-title">Unable to Initialize 3D Engine</div>
          <p class="error-desc">${message}</p>
          <p class="error-desc" style="font-size: 0.8rem; color: var(--color-text-muted);">
            Please ensure hardware acceleration is enabled in your browser settings and that your graphics drivers are up to date.
          </p>
          <button id="error-retry-btn" class="btn-primary-action" style="margin-top: var(--space-2);">
            Retry Loading
          </button>
        </div>
      </div>
    `;

    document.getElementById('error-retry-btn')?.addEventListener('click', () => {
      if (onRetry) {
        onRetry();
      } else {
        window.location.reload();
      }
    });
  }
}
