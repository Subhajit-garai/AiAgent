import { Tool, ToolParameterSchema } from './Tool.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export interface TerminalToolArgs {
  command: string;
  cwd?: string;
  timeoutMs?: number;
}

export class TerminalTool implements Tool {
  readonly name = 'terminal_tool';
  readonly description = 'Execute system shell commands securely inside a terminal.';
  
  readonly parameters: ToolParameterSchema = {
    type: 'object',
    properties: {
      command: {
        type: 'string',
        description: 'The shell command to execute'
      },
      cwd: {
        type: 'string',
        description: 'Working directory in which to execute the command'
      },
      timeoutMs: {
        type: 'number',
        description: 'Execution timeout in milliseconds'
      }
    },
    required: ['command']
  };

  async execute(args: TerminalToolArgs): Promise<any> {
    const { command, cwd, timeoutMs = 30000 } = args;

    // Safety filter: simple prevention of dangerous operations can be added here
    
    try {
      const { stdout, stderr } = await execPromise(command, {
        cwd: cwd || process.cwd(),
        timeout: timeoutMs,
        maxBuffer: 10 * 1024 * 1024 // 10MB limit
      });

      return {
        status: 'success',
        stdout: stdout.trim(),
        stderr: stderr.trim()
      };
    } catch (error: any) {
      return {
        status: 'error',
        code: error.code,
        message: error.message,
        stdout: error.stdout?.trim() || '',
        stderr: error.stderr?.trim() || ''
      };
    }
  }
}
