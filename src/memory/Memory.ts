import { ChatMessage } from '../llm/Provider.js';

export interface Memory {
  addMessage(message: ChatMessage): Promise<void>;
  getMessages(): Promise<ChatMessage[]>;
  clear(): Promise<void>;
}
