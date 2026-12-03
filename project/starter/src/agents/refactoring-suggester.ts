import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { mcpServersConfig } from '../config/mcp.config.js';
import { REFACTORING_SUGGESTER_PROMPT } from '../prompts/index.js';
import { RefactoringSuggestionJSONSchema } from '../types/index.js';

/**
 * Refactoring Suggester Agent
 *
 * Recommends code improvements including:
 * - Architectural enhancements
 * - Design pattern suggestions
 * - Code modernization opportunities
 * - Simplification recommendations
 * - Abstraction and reuse opportunities
 */
export const refactoringSuggester = {
  // Model - use 'inherit' to inherit from orchestrator, or specific: 'sonnet', 'opus', 'haiku'
  model: 'sonnet',

  // System prompt with detailed refactoring guidance
  prompt: REFACTORING_SUGGESTER_PROMPT,
  description: 'Recommends code improvements, design patterns, and architectural enhancements',

  // MCP server configurations for tool access
  mcpServers: [mcpServersConfig.github as any],

  // Structured output schema - enforces consistent JSON output
  structuredOutputSchema: RefactoringSuggestionJSONSchema as Record<string, unknown>
} as unknown as AgentDefinition;
