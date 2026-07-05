import { Provider, ChatMessage, GenerateOptions, GenerateResult } from './Provider.js';

export interface OpenAIConfig {
  apiKey?: string;
  organization?: string;
  baseURL?: string;
  defaultModel?: string;
}

export class OpenAIProvider implements Provider {
  readonly id = 'openai';
  readonly name = 'OpenAI';
  
  private apiKey?: string;
  private baseURL: string;
  private defaultModel: string;

  constructor(config: OpenAIConfig = {}) {
    this.apiKey = config.apiKey || process.env.OPENAI_API_KEY;
    this.baseURL = config.baseURL || 'https://api.openai.com/v1';
    this.defaultModel = config.defaultModel || 'gpt-4o';
  }

  async generate(prompt: string, options?: GenerateOptions): Promise<GenerateResult> {
    return this.chat([{ role: 'user', content: prompt }], options);
  }

  async chat(messages: ChatMessage[], options?: GenerateOptions): Promise<GenerateResult> {
    // In a real implementation, you would use:
    // import OpenAI from 'openai';
    // const openai = new OpenAI({ apiKey: this.apiKey, baseURL: this.baseURL });
    // const response = await openai.chat.completions.create({ ... });
    
    // Skeleton implementation:
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')?.content || '';
    
    return {
      text: `[OpenAI ${this.defaultModel}] Response to: "${lastUserMessage}"`,
      usage: {
        promptTokens: messages.reduce((acc, m) => acc + m.content.length / 4, 0),
        completionTokens: 20,
        totalTokens: messages.reduce((acc, m) => acc + m.content.length / 4, 0) + 20
      }
    };
  }
}
