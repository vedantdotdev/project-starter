import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { mcpServersConfig } from '../config/mcp.config.js';
import { CODE_QUALITY_ANALYZER_PROMPT } from '../prompts/index.js';
import { CodeQualityResultJSONSchema } from '../types/index.js';

/**
 * Code Quality Analyzer Agent
 *
 * Analyzes code for quality issues including:
 * - Security vulnerabilities
 * - Code smells and anti-patterns
 * - Best practice violations
 * - Performance problems
 * - Maintainability concerns
 */
export const codeQualityAnalyzer = {
  // Model - use 'inherit' to inherit from orchestrator, or specific: 'sonnet', 'opus', 'haiku'
  model: 'sonnet',

  // System prompt with detailed analysis instructions
  prompt: CODE_QUALITY_ANALYZER_PROMPT,
  description: 'Analyzes code for quality issues, security vulnerabilities, and best practice violations',

  // MCP server configurations for tool access
  mcpServers: [mcpServersConfig.github as any],

  // Structured output schema - enforces consistent JSON output
  structuredOutputSchema: CodeQualityResultJSONSchema as Record<string, unknown>
} as unknown as AgentDefinition;
