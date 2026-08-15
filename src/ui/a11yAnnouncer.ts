export class A11yAnnouncer {
  private element: HTMLElement | null = null;
  private lastAnnouncement = '';
  private timeoutId: number | null = null;

  constructor(containerId = 'a11y-announcements') {
    if (typeof document !== 'undefined') {
      this.element = document.getElementById(containerId);
    }
  }

  public announce(message: string): void {
    if (!this.element || !message || message === this.lastAnnouncement) return;

    this.lastAnnouncement = message;

    // Reset element content to force screen reader announcement
    this.element.textContent = '';
    
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
    }

    this.timeoutId = window.setTimeout(() => {
      if (this.element) {
        this.element.textContent = message;
      }
    }, 50);
  }
}
