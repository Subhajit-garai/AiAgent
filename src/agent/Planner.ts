import { Provider } from "../llm/Provider.js";

export interface PlanStep {
  id: number;
  description: string;
  dependsOn?: number[];
  status: "pending" | "in_progress" | "completed" | "failed";
  assignedTool?: string;
}

export interface Plan {
  goal: string;
  steps: PlanStep[];
}

export class Planner {
  private provider: Provider;

  constructor(provider: Provider) {
    this.provider = provider;
  }

  /**
   * Generates a step-by-step execution plan for a goal
   */
  async createPlan(goal: string): Promise<Plan> {
    const prompt = `Decompose the following goal into a sequence of execution steps. Format the output as a clean plan.
Goal: ${goal}

Generate a list of steps.`;

    const result = await this.provider.generate(prompt);

    // In a production agent, we would request JSON output and parse it.
    // For this skeleton, we parse lines or generate dummy steps alongside the LLM's raw thoughts.
    const steps: PlanStep[] = [];
    const lines = result.text.split("\n").filter((l) => l.trim().length > 0);

    let stepId = 1;
    for (const line of lines) {
      if (line.match(/^\d+\./) || line.startsWith("-")) {
        steps.push({
          id: stepId++,
          description: line
            .replace(/^\d+\.\s*/, "")
            .replace(/^-\s*/, "")
            .trim(),
          status: "pending",
        });
      }
    }

    // Fallback if no lines parsed cleanly
    if (steps.length === 0) {
      steps.push({
        id: 1,
        description: `Analyze and execute: ${goal}`,
        status: "pending",
      });
    }

    return {
      goal,
      steps,
    };
  }
}
