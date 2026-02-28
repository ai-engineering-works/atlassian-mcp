/**
 * Tool Registry
 * Central registry of all MCP tools from all services
 */

import { bitbucketTools, handleBitbucketTool } from "./bitbucket.js";
import { jiraTools, handleJiraTool } from "./jira.js";
import { confluenceTools, handleConfluenceTool } from "./confluence.js";

/**
 * Get all tool definitions
 */
export function getAllTools() {
  return [...bitbucketTools, ...jiraTools, ...confluenceTools];
}

/**
 * Get tools by service
 */
export function getToolsByService(service: "bitbucket" | "jira" | "confluence") {
  switch (service) {
    case "bitbucket":
      return bitbucketTools;
    case "jira":
      return jiraTools;
    case "confluence":
      return confluenceTools;
  }
}

/**
 * Route tool call to appropriate handler
 */
export async function routeToolCall(
  name: string,
  args: Record<string, unknown>,
): Promise<{ content: Array<{ type: string; text: string }> }> {
  // Determine service from tool name prefix
  const prefix = name.split("_")[0];

  switch (prefix) {
    case "bitbucket":
      return handleBitbucketTool(name, args);
    case "jira":
      return handleJiraTool(name, args);
    case "confluence":
      return handleConfluenceTool(name, args);
    default:
      throw new Error(`Unknown tool prefix: ${prefix}`);
  }
}

/**
 * Tool name to service mapping
 */
export const toolServiceMap: Record<string, "bitbucket" | "jira" | "confluence"> = {};

// Build mapping
for (const tool of bitbucketTools) {
  toolServiceMap[tool.name] = "bitbucket";
}
for (const tool of jiraTools) {
  toolServiceMap[tool.name] = "jira";
}
for (const tool of confluenceTools) {
  toolServiceMap[tool.name] = "confluence";
}

/**
 * Get service for a tool name
 */
export function getToolService(name: string): "bitbucket" | "jira" | "confluence" | undefined {
  return toolServiceMap[name];
}
