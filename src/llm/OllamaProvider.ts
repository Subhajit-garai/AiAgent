import logger from "@/utils/logger.js";
import {
  Provider,
  ChatMessage,
  GenerateOptions,
  GenerateResult,
} from "./Provider.js";

export interface OllamaConfig {
  baseURL?: string;
  defaultModel?: string;
}

export class OllamaProvider implements Provider {
  readonly id = "ollama";
  readonly name = "Ollama (Local)";

  private baseURL: string;
  private defaultModel: string;

  constructor(config: OllamaConfig = {}) {
    this.baseURL = config.baseURL || "http://localhost:11434";
    this.defaultModel = config.defaultModel || "llama3";
  }

  async generate(
    prompt: string,
    options?: GenerateOptions,
  ): Promise<GenerateResult> {
    return this.chat([{ role: "user", content: prompt }], options);
  }

  async chat(
    messages: ChatMessage[],
    options?: GenerateOptions,
  ): Promise<GenerateResult> {
    // Skeleton implementation:

    const response = await fetch(`${this.baseURL}/api/chat`, {
      method: "POST",
      body: JSON.stringify({
        model: this.defaultModel,
        messages: messages,
        stream: false,
      }),
    });

    logger.debug("defaultModel", this.defaultModel);
    logger.debug("formated_responce", JSON.stringify(response));

    let formated_responce = await response.json();
    formated_responce = formated_responce?.message?.content;

    return {
      text: formated_responce,
      usage: {
        promptTokens: messages.reduce(
          (acc, m) => acc + m.content.length / 4,
          0,
        ),
        completionTokens: 20,
        totalTokens:
          messages.reduce((acc, m) => acc + m.content.length / 4, 0) + 20,
      },
    };
  }
}
