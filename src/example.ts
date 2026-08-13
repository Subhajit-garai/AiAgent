// Example run if invoked directly

import { GeminiProvider } from "./llm/GeminiProvider.js";
import { ConversationMemory } from "./memory/ConversationMemory.js";
import { ToolRegistry } from "./tools/ToolRegistry.js";
import { FileTool } from "./tools/FileTool.js";
import { Agent } from "./agent/Agent.js";
import { logger } from "./utils/logger.js";
import { Formatter } from "./agent/formatter.js";
import { OllamaProvider } from "./llm/OllamaProvider.js";

logger.info("--- Running AI Agent Demo ---");

// const provider = new GeminiProvider({
//   apiKey: "[GCP_API_KEY]",
// });

const localProvider = new OllamaProvider({
  defaultModel: "qwen3:8b",
});

const memory = new ConversationMemory();
const tools = new ToolRegistry([new FileTool()]);

const agent = new Agent({
  name: "DemoAgent",
  provider: localProvider,
  memory,
  // tools,
  formatter: new Formatter(memory, "#sg#"),
  planner: false,
});

logger.info(`Created Agent: ${agent.name}`);
logger.info(
  `Available Tools: ${tools
    .getAll()
    .map((t) => t.name)
    .join(", ")}`,
);

// Perform a quick verification of the agent run loop.
// Note: Since LLMs are mocked in our setup, it should respond with:
// "[Gemini gemini-2.5-flash] Response to: ..."
// const result = await agent.run("who is pm of india?");
const result = await agent.run("who is first pm of india?");

// let formated_result = JSON.parse(result);
logger.info(`\nFinal Agent Response:\n${result}`);
