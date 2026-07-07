import { Memory } from "../memory/Memory.js";

export class Formatter {
  history: Memory;
  key: string;
  constructor(history: Memory, key: string) {
    this.history = history;
    this.key = key;
  }

  get(): Memory {
    return this.history;
  }
  getkey(): string {
    return this.key;
  }
}
