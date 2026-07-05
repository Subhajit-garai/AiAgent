# AI Agent Framework Documentation

Welcome to the **AI Agent Framework** documentation. This framework is a modular, extensible, and clean-architecture TypeScript implementation designed to build autonomous agents equipped with planners, LLM providers, conversation memory, and custom tools.

## Table of Contents

1. [Getting Started](getting-started.md)
   - System requirements
   - Installation
   - Basic usage and hello-world execution
2. [Architecture Design](architecture.md)
   - Core components (Agent, Planner, Provider, Memory, Tools)
   - Process workflow and execution loops
3. [Component References](architecture.md#component-details)
   - Agent & Agent Manager
   - LLM Providers (Gemini, OpenAI, Ollama)
   - Memory Layers (Conversation Memory, Vector Memory)
   - Extensible Tool Registry (File, Terminal, Browser Tools)

---

## High-Level Overview

```mermaid
graph TD
    User[User / Goal] --> Agent
    Agent --> Planner[Planner]
    Agent --> Memory[Memory System]
    Agent --> Provider[LLM Provider]
    Agent --> Tools[Tool Registry]
    Tools --> FTool[File Tool]
    Tools --> TTool[Terminal Tool]
    Tools --> BTool[Browser Tool]
```

Our design pattern prioritizes **dependency injection** and **loose coupling**. Every core component is abstracted through a TypeScript interface or base class, allowing you to swap LLM backends (like switching from OpenAI to Google Gemini) or memory databases without changing the core agent runner loop.
