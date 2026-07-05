# Architecture & Design Guide

This document describes the design philosophy and component architecture of the AI Agent Framework.

## Core Design Philosophy

- **Decoupled Interfaces**: LLM providers, tools, and memory managers are defined as TypeScript interfaces, enabling plug-and-play architecture.
- **Predictable Agent Cycles**: The execution cycle is structured as: `Goal` -> `Planning` -> `Iterative Reasoning` -> `Tool Calls` -> `Final Output`.
- **Production Ready Utilities**: Features built-in secure terminal run utilities and real file manipulation systems rather than mock placeholders.

---

## Technical Component Details

### 1. Agent Loop & Plan Executor
The `Agent` coordinates conversation memory, available tools, and the planning process.

```mermaid
sequenceDiagram
    autonumber
    User->>Agent: Run Task
    Agent->>Planner: Create Execution Plan
    Planner-->>Agent: Plan (Steps)
    loop Iterative Loop (until finished)
        Agent->>Memory: Get Messages History
        Agent->>Provider: Request LLM completion
        Provider-->>Agent: Response (Thoughts + Tool Calls)
        alt Tool Call Requested
            Agent->>ToolRegistry: Execute Tool
            ToolRegistry-->>Agent: Tool Result
            Agent->>Memory: Save Tool Result
        else No Tool Call (Finish)
            Agent-->>User: Return Output
        end
    end
```

### 2. LLM Providers
`Provider` defines the baseline for text generation and chat endpoints.
- **OpenAIProvider**: Integrates with GPT-4 / GPT-3.5 APIs.
- **GeminiProvider**: Connects to Google Gemini API models.
- **OllamaProvider**: Integrates with local model endpoints (defaulting to `http://localhost:11434`).

### 3. Memory Stores
- **ConversationMemory**: Keeps message context in-memory in chronological order.
- **VectorMemory**: Converts incoming messages into embeddings (mocked) and performs similarity keyword searches to support retrieval-augmented retrieval (RAG).

### 4. Agent Tools
All tools implement the `Tool` interface, requiring a `parameters` JSON schema so that LLM providers can easily perform function calling.
- **FileTool**: Read, write, or list directories on disk safely.
- **TerminalTool**: Asynchronous command runner using shell spawn operations.
- **BrowserTool**: Custom mock structure for orchestrating web interactions.
