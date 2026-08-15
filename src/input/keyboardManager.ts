export class KeyboardManager {
  private pressedKeys = new Set<string>();
  private justPressedKeys = new Set<string>();
  private isModalOpen = false;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onBlurBound: () => void;

  constructor() {
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onBlurBound = this.handleBlur.bind(this);
  }

  public start(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('blur', this.onBlurBound);
  }

  public stop(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('blur', this.onBlurBound);
    this.pressedKeys.clear();
    this.justPressedKeys.clear();
  }

  public setModalOpen(open: boolean): void {
    this.isModalOpen = open;
    if (open) {
      this.pressedKeys.clear();
      this.justPressedKeys.clear();
    }
  }

  public isKeyDown(code: string): boolean {
    if (this.isModalOpen || this.isInputFocused()) return false;
    return this.pressedKeys.has(code.toLowerCase());
  }

  /**
   * Consumes a single-frame edge keypress (e.g. for toggle actions).
   */
  public consumeKeyPress(code: string): boolean {
    if (this.isModalOpen || this.isInputFocused()) return false;
    const lower = code.toLowerCase();
    if (this.justPressedKeys.has(lower)) {
      this.justPressedKeys.delete(lower);
      return true;
    }
    return false;
  }

  public clearFrameKeys(): void {
    this.justPressedKeys.clear();
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const key = e.key.toLowerCase();
    const code = e.code.toLowerCase();

    // Prevent scrolling for game controls when not in input
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'space'].includes(key) && !this.isInputFocused()) {
      e.preventDefault();
    }

    if (!this.pressedKeys.has(key) && !this.pressedKeys.has(code)) {
      this.justPressedKeys.add(key);
      this.justPressedKeys.add(code);
    }

    this.pressedKeys.add(key);
    this.pressedKeys.add(code);
  }

  private handleKeyUp(e: KeyboardEvent): void {
    const key = e.key.toLowerCase();
    const code = e.code.toLowerCase();
    this.pressedKeys.delete(key);
    this.pressedKeys.delete(code);
  }

  private handleBlur(): void {
    this.pressedKeys.clear();
    this.justPressedKeys.clear();
  }

  private isInputFocused(): boolean {
    if (typeof document === 'undefined') return false;
    const active = document.activeElement;
    if (!active) return false;
    const tag = active.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || (active as HTMLElement).isContentEditable;
  }
}
