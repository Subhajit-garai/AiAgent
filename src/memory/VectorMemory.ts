import { Memory } from './Memory.js';
import { ChatMessage } from '../llm/Provider.js';

export interface VectorItem {
  id: string;
  vector: number[];
  content: string;
  metadata?: Record<string, any>;
}

export class VectorMemory implements Memory {
  private items: VectorItem[] = [];
  private messages: ChatMessage[] = [];

  constructor() {}

  async addMessage(message: ChatMessage): Promise<void> {
    this.messages.push(message);
    
    // In a real implementation, we would embed the message content and insert into a vector database
    const mockVector = Array.from({ length: 1536 }, () => Math.random());
    await this.addVector({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      vector: mockVector,
      content: message.content,
      metadata: { role: message.role, name: message.name }
    });
  }

  async getMessages(): Promise<ChatMessage[]> {
    return [...this.messages];
  }

  async clear(): Promise<void> {
    this.items = [];
    this.messages = [];
  }

  async addVector(item: VectorItem): Promise<void> {
    this.items.push(item);
  }

  /**
   * Search memory using similarity or fallback keyword matching
   */
  async search(query: string, limit: number = 3): Promise<VectorItem[]> {
    // In a real implementation, we would generate an embedding for the query and run cosine similarity in a Vector DB
    // Simple mock search returns items containing query keywords, or the latest items
    const keywords = query.toLowerCase().split(/\s+/);
    const scored = this.items.map(item => {
      let score = 0;
      for (const keyword of keywords) {
        if (item.content.toLowerCase().includes(keyword)) {
          score += 1;
        }
      }
      return { item, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(s => s.item);
  }
}
