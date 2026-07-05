import { Tool, ToolParameterSchema } from './Tool.js';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface FileToolArgs {
  operation: 'read' | 'write' | 'list';
  filePath: string;
  content?: string;
}

export class FileTool implements Tool {
  readonly name = 'file_tool';
  readonly description = 'Perform filesystem operations: read a file, write a file, or list a directory.';
  
  readonly parameters: ToolParameterSchema = {
    type: 'object',
    properties: {
      operation: {
        type: 'string',
        description: 'Operation to run: read, write, or list',
        enum: ['read', 'write', 'list']
      },
      filePath: {
        type: 'string',
        description: 'Path of the target file or directory'
      },
      content: {
        type: 'string',
        description: 'Content to write (required for write operation)'
      }
    },
    required: ['operation', 'filePath']
  };

  async execute(args: FileToolArgs): Promise<any> {
    const { operation, filePath, content } = args;
    const resolvedPath = path.resolve(filePath);

    // Simple security check: prevent escaping project root if desired (optional)
    
    switch (operation) {
      case 'read': {
        const fileContent = await fs.readFile(resolvedPath, 'utf-8');
        return {
          status: 'success',
          path: resolvedPath,
          content: fileContent
        };
      }
      case 'write': {
        if (content === undefined) throw new Error('Content is required for write operation.');
        await fs.mkdir(path.dirname(resolvedPath), { recursive: true });
        await fs.writeFile(resolvedPath, content, 'utf-8');
        return {
          status: 'success',
          path: resolvedPath,
          bytesWritten: content.length
        };
      }
      case 'list': {
        const stats = await fs.stat(resolvedPath);
        if (!stats.isDirectory()) {
          throw new Error(`Path "${resolvedPath}" is not a directory.`);
        }
        const files = await fs.readdir(resolvedPath);
        return {
          status: 'success',
          path: resolvedPath,
          files
        };
      }
      default:
        throw new Error(`Unsupported file operation: "${operation}"`);
    }
  }
}
