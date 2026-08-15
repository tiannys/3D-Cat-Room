export interface ModalOptions {
  onClose: () => void;
}

export class ControlsModal {
  private container: HTMLElement | null = null;
  private previouslyFocused: HTMLElement | null = null;
  private onKeyDownBound: (e: KeyboardEvent) => void;

  constructor(private readonly options: ModalOptions) {
    this.onKeyDownBound = this.handleKeyDown.bind(this);
  }

  public show(): void {
    if (typeof document === 'undefined') return;

    this.previouslyFocused = document.activeElement as HTMLElement;
    this.container = document.getElementById('modal-container');
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="modal-backdrop ui-interactive" id="modal-backdrop">
        <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-header">
            <h2 id="modal-title">Keyboard & Navigation Guide</h2>
            <button class="modal-close-btn" id="modal-close-btn" aria-label="Close help modal">&times;</button>
          </div>
          <p style="font-size: 0.875rem; color: var(--color-text-secondary);">
            Use the following controls to navigate the room and interact with the cat:
          </p>
          <div class="hotkeys-grid">
            <div class="hotkey-item">
              <span class="hotkey-action">Move Forward</span>
              <span class="hotkey-badge">W / &uarr;</span>
            </div>
            <div class="hotkey-item">
              <span class="hotkey-action">Move Backward</span>
              <span class="hotkey-badge">S / &darr;</span>
            </div>
            <div class="hotkey-item">
              <span class="hotkey-action">Turn Left</span>
              <span class="hotkey-badge">A / &larr;</span>
            </div>
            <div class="hotkey-item">
              <span class="hotkey-action">Turn Right</span>
              <span class="hotkey-badge">D / &rarr;</span>
            </div>
            <div class="hotkey-item">
              <span class="hotkey-action">Toggle Mode</span>
              <span class="hotkey-badge">M</span>
            </div>
            <div class="hotkey-item">
              <span class="hotkey-action">Reset Position</span>
              <span class="hotkey-badge">R</span>
            </div>
            <div class="hotkey-item">
              <span class="hotkey-action">Orbit / Pan / Zoom</span>
              <span class="hotkey-badge">Mouse Drag / Scroll</span>
            </div>
            <div class="hotkey-item">
              <span class="hotkey-action">Toggle Help</span>
              <span class="hotkey-badge">H / Esc</span>
            </div>
          </div>
          <div style="margin-top: var(--space-2); display: flex; justify-content: flex-end;">
            <button id="modal-confirm-btn" class="btn-primary-action">Got it</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn')?.addEventListener('click', () => this.hide());
    document.getElementById('modal-confirm-btn')?.addEventListener('click', () => this.hide());
    document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'modal-backdrop') {
        this.hide();
      }
    });

    window.addEventListener('keydown', this.onKeyDownBound);
    document.getElementById('modal-confirm-btn')?.focus();
  }

  public hide(): void {
    if (!this.container) return;
    this.container.innerHTML = '';
    window.removeEventListener('keydown', this.onKeyDownBound);
    if (this.previouslyFocused && typeof this.previouslyFocused.focus === 'function') {
      this.previouslyFocused.focus();
    }
    this.options.onClose();
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      this.hide();
    }
  }
}
