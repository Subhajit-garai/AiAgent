import { Provider } from "../llm/Provider.js";
import { Memory } from "../memory/Memory.js";
import { ToolRegistry } from "../tools/ToolRegistry.js";
import { Planner, Plan } from "./Planner.js";
import { logger } from "../utils/logger.js";
import { Formatter } from "./formatter.js";

export interface AgentConfig {
  name: string;
  provider: Provider;
  memory: Memory;
  log?: boolean;
  tools?: ToolRegistry;
  planner?: boolean;
  formatter?: Formatter;
  systemPrompt?: string;
  maxIterations?: number;
}

export class Agent {
  readonly name: string;
  private provider: Provider;
  private memory: Memory;
  private tools: ToolRegistry;
  private planner: Planner | null;
  private formatter?: Formatter | null;
  private systemPrompt: string;
  private maxIterations: number;

  constructor(config: AgentConfig) {
    this.name = config.name;
    this.provider = config.provider;
    this.memory = config.memory;
    this.tools = config.tools || new ToolRegistry();
    config.planner
      ? ((this.planner = new Planner(this.provider)),
        logger.info(`[Agent: ${this.name}] init planner .`))
      : (this.planner = null);
    this.systemPrompt =
      config.systemPrompt ||
      `You are an autonomous AI Agent named ${this.name}.`;
    this.maxIterations = config.maxIterations || 10;

    this.formatter = config.formatter ? config.formatter : null;
  }

  getToolRegistry(): ToolRegistry {
    return this.tools;
  }

  async run(task: string): Promise<string> {
    logger.info(`[Agent: ${this.name}] Starting task: "${task}"`);

    // 1. Create execution plan

    // here optimization is need to make ai Agent better like how i use memory to give context to llm
    // Initialize session memory

    if (this.planner) {
      const plan = await this.planner.createPlan(task);

      logger.info(
        `[Agent: ${this.name}] Created plan with ${plan.steps.length} steps.`,
      );

      await this.memory.addMessage({
        role: "system",
        content: `${this.systemPrompt}\nHere is the plan for this task:\n${plan.steps.map((s) => `${s.id}. ${s.description}`).join("\n")}`,
      });
    } else {
      await this.memory.addMessage({
        role: "system",
        content: `${this.systemPrompt}`,
      });
    }

    // init tools if provided

    if (this.tools.getAll().length > 0) {
      await this.memory.addMessage({
        role: "system",
        content: `use available tool when need to execute some task.\nHere are the available tools:\n${this.tools
          .getAll()
          .map((t) => t.name + "->" + t.description)
          .join("\n")}`,
      });
    }

    if (this.formatter) {
      // await this.memory.addMessage(...this.formatter.get().getMessages());

      await this.memory.addMessage({
        role: "system",
        content: `
       If any tool have then tool infomation will provided. if not then not need to call any tool.
       argument names are strictly followed from tool json schema.
       how give output : 
        '#sg#' use this for start and end of json.
       #sg#
       {
       "FINAL_ANS": "for final ans . eg FINAL_ANS: This is a sample output.",
       "SUMMARY": "for summary of task and how you done it , short and clear.",
       "TOOL": "for  call tool" or "null ",
       "ARGS": "Tool Arguments" or "null "
    }#sg#
      `,
      });
    }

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
      const response = await this.provider.chat(history); //  llm call

      // let response: any;
      // response = { text: "i will help you" };

      let final_answer = this.formatter?.getLLMResponseValue(
        response.text,
        "FINAL_ANS",
      );

      let summary = this.formatter?.getLLMResponseValue(
        response.text,
        "SUMMARY",
      );
      let tool = this.formatter?.getLLMResponseValue(response.text, "TOOL");
      let args = this.formatter?.getLLMResponseValue(response.text, "ARGS");

      // logger.info("ValidResponse ---->", ValidResponse);

      // Save LLM's thought to memory

      logger.info(
        `[Agent: ${this.name}] cost of response --->`,
        response.usage,
      );

      // tool
      // Simple regex parser to check if a tool call was requested.
      // E.g., Tool: tool_name, Args: { ... }

      if (tool != "null" || tool != null) {
        logger.info(`[Agent: ${this.name}] Tool call match:`, tool);
        logger.info(`[Agent: ${this.name}] Args match:`, args);

        if (tool && this.tools.has(tool)) {
          try {
            if (args) {
              args = JSON.parse(args);
            }
          } catch (e) {
            logger.warn(`Failed to parse tool arguments: ${args}`);
          }

          logger.info(
            `[Agent: ${this.name}] Executing tool: ${tool} with args:`,
            args,
          );
          try {
            const toolResult = await this.tools.execute(tool, args);
            await this.memory.addMessage({
              role: "tool",
              name: tool,
              content: JSON.stringify(toolResult),
            });
          } catch (err: any) {
            await this.memory.addMessage({
              role: "tool",
              name: tool,
              content: `Error executing tool: ${err.message}`,
            });
          }
        } else {
          // No tool requested, agent finished or has given final answer
          logger.info(`[Agent: ${this.name}] Execution complete.`);
          return final_answer ? final_answer : "None";
        }

        //  add final summry

        if (summary) {
          await this.memory.addMessage({
            role: "assistant",
            content: summary,
          });
        }
      }
    }

    throw new Error(
      `Agent reached maximum iteration limit (${this.maxIterations}) without finishing.`,
    );
  }
}
