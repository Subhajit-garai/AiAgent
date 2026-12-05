import { GoogleGenAI } from "@google/genai";
import {
  Provider,
  ChatMessage,
  GenerateOptions,
  GenerateResult,
} from "./Provider.js";
import logger from "../utils/logger.js";

export interface GeminiConfig {
  apiKey?: string;
  defaultModel?: string;
}

export class GeminiProvider implements Provider {
  readonly id = "gemini";
  readonly name = "Google Gemini";

  private apiKey?: string;
  private defaultModel: string;

  constructor(config: GeminiConfig = {}) {
    this.apiKey = config.apiKey || process.env.GEMINI_API_KEY;
    this.defaultModel = config.defaultModel || "gemini-2.5-flash";
  }

  async generate(
    prompt: string,
    options?: GenerateOptions,
  ): Promise<GenerateResult> {
    return this.chat([{ role: "user", content: prompt }], options);
  }

  async ListModels() {
    const ai = new GoogleGenAI({ apiKey: this.apiKey });
    const models = await ai.models.list();
    models.page.map((model) => {
      console.log("------->", model.name);
    });
  }
  async chat(
    messages: ChatMessage[],
    options?: GenerateOptions,
  ): Promise<GenerateResult> {
    if (!this.apiKey) {
      logger.info(
        "No Gemini API key configured, falling back to mock response.",
      );
      const lastUserMessage =
        [...messages].reverse().find((m) => m.role === "user")?.content || "";

      return {
        text: `[Gemini ${this.defaultModel}] Response to: "${lastUserMessage}"`,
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

    // Map chat messages to the format expected by the GoogleGenAI SDK
    const contents: any[] = [];
    const systemParts: string[] = [];

    for (const msg of messages) {
      if (msg.role === "system") {
        systemParts.push(msg.content);
      } else {
        const role = msg.role === "assistant" ? "model" : "user";
        let text = msg.content;
        if (msg.role === "tool") {
          text = `[Tool Output: ${msg.name || "unknown"}] ${msg.content}`;
        }

        // Merge consecutive messages of the same role
        if (
          contents.length > 0 &&
          contents[contents.length - 1].role === role
        ) {
          contents[contents.length - 1].parts[0].text += `\n\n${text}`;
        } else {
          contents.push({
            role,
            parts: [{ text }],
          });
        }
      }
    }

    const systemInstruction =
      systemParts.length > 0 ? systemParts.join("\n\n") : undefined;

    const ai = new GoogleGenAI({ apiKey: this.apiKey });

    const response = await ai.models.generateContent({
      model: this.defaultModel,
      contents,
      config: {
        systemInstruction,
        temperature: options?.temperature,
        maxOutputTokens: options?.maxTokens,
        topP: options?.topP,
        stopSequences: options?.stop,
        responseMimeType:
          options?.responseFormat === "json" ? "application/json" : undefined,
      },
    });

    return {
      text: response.text || "",
      usage: response.usageMetadata
        ? {
            promptTokens: response.usageMetadata.promptTokenCount || 0,
            completionTokens: response.usageMetadata.candidatesTokenCount || 0,
            totalTokens: response.usageMetadata.totalTokenCount || 0,
          }
        : {
            promptTokens: messages.reduce(
              (acc, m) => acc + m.content.length / 4,
              0,
            ),
            completionTokens: response.text
              ? Math.ceil(response.text.length / 4)
              : 20,
            totalTokens:
              messages.reduce((acc, m) => acc + m.content.length / 4, 0) +
              (response.text ? Math.ceil(response.text.length / 4) : 20),
          },
      raw: response,
    };
  }
}
