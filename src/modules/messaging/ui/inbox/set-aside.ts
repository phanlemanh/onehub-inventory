/**
 * The suggestions a person set aside on this page (row ZL-6). The server writes each one down, and until it has, whoever opens the
 * conversation again would be offered it once more. One the server did not write down comes back, wherever it is looked at by then.
 */
export class SetAside {
  private readonly ids = new Set<string>();
  private readonly listeners = new Set<() => void>();

  has = (id: string) => this.ids.has(id);
  add = (id: string) => void this.ids.add(id);
  /** The server did not write it down. */
  back(id: string) {
    this.ids.delete(id);
    for (const listener of this.listeners) listener();
  }
  onBack(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }
  /** Someone else is signed in. */
  clear = () => this.ids.clear();
}
