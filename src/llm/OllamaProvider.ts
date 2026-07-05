import { Provider, ChatMessage, GenerateOptions, GenerateResult } from './Provider.js';

export interface OllamaConfig {
  baseURL?: string;
  defaultModel?: string;
}

export class OllamaProvider implements Provider {
  readonly id = 'ollama';
  readonly name = 'Ollama (Local)';
  
  private baseURL: string;
  private defaultModel: string;

  constructor(config: OllamaConfig = {}) {
    this.baseURL = config.baseURL || 'http://localhost:11434';
    this.defaultModel = config.defaultModel || 'llama3';
  }

  async generate(prompt: string, options?: GenerateOptions): Promise<GenerateResult> {
    return this.chat([{ role: 'user', content: prompt }], options);
  }

  async chat(messages: ChatMessage[], options?: GenerateOptions): Promise<GenerateResult> {
    // In a real implementation, you would perform a fetch request to Ollama's endpoint:
    // const response = await fetch(`${this.baseURL}/api/chat`, { method: 'POST', body: JSON.stringify(...) });
    
    // Skeleton implementation:
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')?.content || '';
    
    return {
      text: `[Ollama ${this.defaultModel}] Response to: "${lastUserMessage}"`,
      usage: {
        promptTokens: messages.reduce((acc, m) => acc + m.content.length / 4, 0),
        completionTokens: 20,
        totalTokens: messages.reduce((acc, m) => acc + m.content.length / 4, 0) + 20
      }
    };
  }
}
