import { Memory } from './Memory.js';
import { ChatMessage } from '../llm/Provider.js';

export class ConversationMemory implements Memory {
  private messages: ChatMessage[] = [];

  constructor(initialMessages: ChatMessage[] = []) {
    this.messages = [...initialMessages];
  }

  async addMessage(message: ChatMessage): Promise<void> {
    this.messages.push(message);
  }

  async getMessages(): Promise<ChatMessage[]> {
    return [...this.messages];
  }

  async clear(): Promise<void> {
    this.messages = [];
  }
}
