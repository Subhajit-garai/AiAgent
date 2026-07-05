// Example run if invoked directly
import { fileURLToPath } from "url";
import { GeminiProvider } from "./llm/GeminiProvider.js";
import { ConversationMemory } from "./memory/ConversationMemory.js";
import { ToolRegistry } from "./tools/ToolRegistry.js";
import { FileTool } from "./tools/FileTool.js";
import { Agent } from "./agent/Agent.js";
import { logger } from "./utils/logger.js";

logger.info("--- Running AI Agent Demo ---");

const provider = new GeminiProvider({
  apiKey: "",
});
const memory = new ConversationMemory();
const tools = new ToolRegistry([new FileTool()]);

const agent = new Agent({
  name: "DemoAgent",
  provider,
  memory,
  tools,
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
const result = await agent.run("who is pm of india?");
logger.info(`\nFinal Agent Response:\n${result}`);
