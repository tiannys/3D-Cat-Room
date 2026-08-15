export class PRNG {
  private state: number;

  constructor(seed: number = 1337) {
    this.state = (seed === 0 ? 1 : seed) >>> 0;
  }

  /**
   * Generates a pseudo-random floating point number in [0, 1).
   */
  public next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Generates a random float in [min, max).
   */
  public range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /**
   * Generates a random integer in [min, max] inclusive.
   */
  public rangeInt(min: number, max: number): number {
    const minCeil = Math.ceil(min);
    const maxFloor = Math.floor(max);
    return Math.floor(this.next() * (maxFloor - minCeil + 1)) + minCeil;
  }

  /**
   * Returns a random element from a non-empty array.
   */
  public choice<T>(array: readonly T[]): T {
    if (array.length === 0) {
      throw new Error('Cannot choose from empty array');
    }
    const idx = Math.floor(this.next() * array.length);
    return array[idx];
  }

  /**
   * Returns true with the given probability [0, 1].
   */
  public boolean(probability = 0.5): boolean {
    return this.next() < probability;
  }

  /**
   * Resets the seed.
   */
  public setSeed(seed: number): void {
    this.state = (seed === 0 ? 1 : seed) >>> 0;
  }
}
