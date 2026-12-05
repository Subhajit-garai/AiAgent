import logger from "@/utils/logger.js";
import { Memory } from "../memory/Memory.js";

export class Formatter {
  history: Memory;
  key: string;
  constructor(history: Memory, key: string = "#sg#") {
    this.history = history;
    this.key = key;
  }

  get(): Memory {
    return this.history;
  }
  getkey(): string {
    return this.key;
  }

  getLLMResponseValue(text: string, key: string): string | null {
    const patternKey = `${this.key}\\s*([\\s\\S]*?)\\s*${this.key}`;
    const regex = new RegExp(patternKey);
    const match = text?.match(regex);

    if (!match) {
      return null;
    }

    try {
      const json = JSON.parse(match[1]);
      return json[key] ?? null;
    } catch {
      return null;
    }
  }
}
