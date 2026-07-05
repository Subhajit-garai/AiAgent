import { Agent } from './Agent.js';

export class AgentManager {
  private agents: Map<string, Agent> = new Map();

  constructor() {}

  registerAgent(agent: Agent): void {
    if (this.agents.has(agent.name)) {
      throw new Error(`Agent with name "${agent.name}" is already registered.`);
    }
    this.agents.set(agent.name, agent);
  }

  getAgent(name: string): Agent | undefined {
    return this.agents.get(name);
  }

  deleteAgent(name: string): boolean {
    return this.agents.delete(name);
  }

  listAgents(): string[] {
    return Array.from(this.agents.keys());
  }
}
