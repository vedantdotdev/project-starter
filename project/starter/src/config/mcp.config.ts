/**
 * Model Context Protocol (MCP) server configurations
 *
 * Required MCP Servers:
 * 1. GitHub - For PR/repo operations
 * 2. ESLint - For code linting and style analysis
 *
 * Documentation:
 * - MCP Protocol: https://modelcontextprotocol.io
 * - GitHub MCP: https://github.com/github/github-mcp-server
 * - ESLint MCP: https://eslint.org/docs/latest/use/mcp
 */

export const mcpServersConfig = {
  /**
   * GitHub MCP Server
   * Provides tools for GitHub API operations
   *
   * Configuration:
   * - type: 'stdio' - Uses standard input/output for communication
   * - command: 'npx' - Launch via npm
   * - args: ['-y', '@modelcontextprotocol/server-github'] - Install and run latest
   * - env: Maps GITHUB_TOKEN to GITHUB_PERSONAL_ACCESS_TOKEN (MCP server expects this name)
   *
   * Note: GITHUB_TOKEN is optional (recommended for private repos and higher rate limits).
   * Without it, GitHub API uses lower rate limits but public repos still work.
   */
  github: {
    type: 'stdio' as const,
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-github'],
    env: {
      GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_TOKEN || ''
    }
  },

  /**
   * ESLint MCP Server
   * Provides tools for linting and code quality analysis
   *
   * Configuration:
   * - type: 'stdio' - Uses standard input/output for communication
   * - command: 'npx' - Launch via npm
   * - args: ['-y', '@eslint/mcp@latest'] - Install and run latest version
   * - env: {} - No special environment variables needed
   */
  eslint: {
    type: 'stdio' as const,
    command: 'npx',
    args: ['-y', '@eslint/mcp@latest'],
    env: {}
  }
};
