# Getting Started Guide

This guide walks you through setting up and running your first autonomous agent using the AI Agent Framework.

## Requirements
- **Node.js**: `v18` or higher
- **npm**: `v9` or higher

## Installation

1. Install the workspace dependencies:
   ```bash
   npm install
   ```
2. Build the project using the TypeScript compiler:
   ```bash
   npm run build
   ```

## Basic Usage

Here is a simple example showing how to initialize an LLM Provider, a local Conversation Memory store, a custom tool, and run the Agent loop:

```typescript
import { 
  Agent, 
  GeminiProvider, 
  ConversationMemory, 
  ToolRegistry, 
  FileTool 
} from '../index.js';

// 1. Initialize the LLM provider (mocked by default, or connects to external endpoints)
const provider = new GeminiProvider({
  apiKey: process.env.GEMINI_API_KEY
});

// 2. Initialize memory to track the conversation flow
const memory = new ConversationMemory();

// 3. Register tools that the agent can execute
const tools = new ToolRegistry([
  new FileTool()
]);

// 4. Instantiate the Agent
const agent = new Agent({
  name: 'DemoAgent',
  provider,
  memory,
  tools
});

// 5. Run the agent execution loop
const finalResult = await agent.run('List the files in the directory and summarize the project.');
console.log('Result:', finalResult);
```

## Running the Demo

The framework contains a built-in demo execution code in the main entry point file. You can run it directly:

```bash
npm start
```

This will run the demo using the `tsx` ts-node runner, generating steps and showing tool execution cycles in real-time.
