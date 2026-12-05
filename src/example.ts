// Example run if invoked directly

import { GeminiProvider } from "./llm/GeminiProvider.js";
import { ConversationMemory } from "./memory/ConversationMemory.js";
import { ToolRegistry } from "./tools/ToolRegistry.js";
import { FileTool } from "./tools/FileTool.js";
import { Agent } from "./agent/Agent.js";
import { logger } from "./utils/logger.js";
import { Formatter } from "./agent/formatter.js";
import { OllamaProvider } from "./llm/OllamaProvider.js";
import "dotenv/config";

logger.info("--- Running AI Agent Demo ---");

const provider = new GeminiProvider({
  apiKey: process.env.GEMINI_API_KEY,
  defaultModel: "gemini-flash-latest",
});

// provider.ListModels();

const localProvider = new OllamaProvider({
  defaultModel: "qwen3.5:4b", //qwen3.5:4b
});

const memory = new ConversationMemory();
const tools = new ToolRegistry([new FileTool()]);

if (false) {
  let arg = {
    operation: "write",
    filePath: "first_pm_of_india.txt",
    content: "Jawaharlal Nehru was the first Prime Minister of India.",
  };

  tools.execute("file_tool", arg);
} else {
  const agent = new Agent({
    name: "DemoAgent",
    provider: provider,
    memory,
    tools,
    formatter: new Formatter(memory, "#sg#"),
    planner: false,
  });

  logger.info("used model", provider.name);

  logger.info(`Created Agent: ${agent.name}`);
  logger.info(
    `Available Tools: ${tools
      .getAll()
      .map((t) => t.name)
      .join(", ")}`,
  );

  const result = await agent.run("who is first pm of india? and save it.");

  logger.info(`\nFinal Agent Response:\n${result}`);
}
