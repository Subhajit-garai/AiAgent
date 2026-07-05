import { Provider, ChatMessage } from "../llm/Provider.js";
import { Memory } from "../memory/Memory.js";
import { ToolRegistry } from "../tools/ToolRegistry.js";
import { Planner, Plan } from "./Planner.js";
import { logger } from "../utils/logger.js";

export interface AgentConfig {
  name: string;
  provider: Provider;
  memory: Memory;
  tools?: ToolRegistry;
  systemPrompt?: string;
  maxIterations?: number;
}

export class Agent {
  readonly name: string;
  private provider: Provider;
  private memory: Memory;
  private tools: ToolRegistry;
  private planner: Planner;
  private systemPrompt: string;
  private maxIterations: number;

  constructor(config: AgentConfig) {
    this.name = config.name;
    this.provider = config.provider;
    this.memory = config.memory;
    this.tools = config.tools || new ToolRegistry();
    this.planner = new Planner(this.provider);
    this.systemPrompt =
      config.systemPrompt ||
      `You are an autonomous AI Agent named ${this.name}. You solve tasks by thinking step by step and using available tools.`;
    this.maxIterations = config.maxIterations || 10;
  }

  getToolRegistry(): ToolRegistry {
    return this.tools;
  }

  async run(task: string): Promise<string> {
    logger.info(`[Agent: ${this.name}] Starting task: "${task}"`);

    // 1. Create execution plan
    const plan = await this.planner.createPlan(task);
    logger.info(
      `[Agent: ${this.name}] Created plan with ${plan.steps.length} steps.`,
    );

    // Initialize session memory
    await this.memory.addMessage({
      role: "system",
      content: `${this.systemPrompt}\nHere is the plan for this task:\n${plan.steps.map((s) => `${s.id}. ${s.description}`).join("\n")}`,
    });

    await this.memory.addMessage({
      role: "user",
      content: `Begin executing the task: "${task}"`,
    });

    let iterations = 0;

    while (iterations < this.maxIterations) {
      iterations++;
      logger.info(
        `[Agent: ${this.name}] Reasoning iteration ${iterations}/${this.maxIterations}...`,
      );

      const history = await this.memory.getMessages();
      const response = await this.provider.chat(history);

      // Save LLM's thought to memory
      await this.memory.addMessage({
        role: "assistant",
        content: response.text,
      });

      // Simple regex parser to check if a tool call was requested.
      // E.g., Tool: tool_name, Args: { ... }
      const toolCallMatch = response.text.match(/Tool:\s*(\w+)/i);
      const argsMatch = response.text.match(/Args:\s*(\{.*\})/i);

      if (toolCallMatch && this.tools.has(toolCallMatch[1])) {
        const toolName = toolCallMatch[1];
        let args = {};
        try {
          if (argsMatch) {
            args = JSON.parse(argsMatch[1]);
          }
        } catch (e) {
          logger.warn(`Failed to parse tool arguments: ${argsMatch?.[1]}`);
        }

        logger.info(
          `[Agent: ${this.name}] Executing tool: ${toolName} with args:`,
          args,
        );
        try {
          const toolResult = await this.tools.execute(toolName, args);
          await this.memory.addMessage({
            role: "tool",
            name: toolName,
            content: JSON.stringify(toolResult),
          });
        } catch (err: any) {
          await this.memory.addMessage({
            role: "tool",
            name: toolName,
            content: `Error executing tool: ${err.message}`,
          });
        }
      } else {
        // No tool requested, agent finished or has given final answer
        logger.info(`[Agent: ${this.name}] Execution complete.`);
        return response.text;
      }
    }

    throw new Error(
      `Agent reached maximum iteration limit (${this.maxIterations}) without finishing.`,
    );
  }
}
