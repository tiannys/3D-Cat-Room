type EventCallback<T = any> = (data: T) => void;

export class EventEmitter<TEventMap extends Record<string, any>> {
  private listeners: { [K in keyof TEventMap]?: Array<EventCallback<TEventMap[K]>> } = {};

  public on<K extends keyof TEventMap>(event: K, callback: EventCallback<TEventMap[K]>): () => void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event]!.push(callback);

    // Return unsubscribe function
    return () => {
      this.off(event, callback);
    };
  }

  public off<K extends keyof TEventMap>(event: K, callback: EventCallback<TEventMap[K]>): void {
    const list = this.listeners[event];
    if (!list) return;
    const index = list.indexOf(callback);
    if (index !== -1) {
      list.splice(index, 1);
    }
  }

  public emit<K extends keyof TEventMap>(event: K, data: TEventMap[K]): void {
    const list = this.listeners[event];
    if (!list) return;
    // Copy array to protect against mutations during callbacks
    const copy = [...list];
    for (const callback of copy) {
      callback(data);
    }
  }

  public clear(): void {
    this.listeners = {};
  }
}
