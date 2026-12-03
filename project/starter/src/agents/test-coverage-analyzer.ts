import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { mcpServersConfig } from '../config/mcp.config.js';
import { TEST_COVERAGE_ANALYZER_PROMPT } from '../prompts/index.js';
import { TestCoverageResultJSONSchema } from '../types/index.js';

/**
 * Test Coverage Analyzer Agent
 *
 * Evaluates test completeness and identifies gaps including:
 * - Untested functions and code paths
 * - Missing edge case coverage
 * - Error handling test gaps
 * - Integration test opportunities
 */
export const testCoverageAnalyzer = {
  // Model - use 'inherit' to inherit from orchestrator, or specific: 'sonnet', 'opus', 'haiku'
  model: 'sonnet',

  // System prompt with detailed test analysis instructions
  prompt: TEST_COVERAGE_ANALYZER_PROMPT,
  description: 'Evaluates test coverage and identifies missing test cases prioritized by risk',

  // MCP server configurations for tool access
  mcpServers: [mcpServersConfig.github as any],

  // Structured output schema - enforces consistent JSON output
  structuredOutputSchema: TestCoverageResultJSONSchema as Record<string, unknown>
} as unknown as AgentDefinition;
