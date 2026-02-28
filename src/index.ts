/**
 * Atlassian MCP Server
 * Model Context Protocol server for Bitbucket, Jira, and Confluence integration
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { getSafeConfig } from "./config.js";
import { tokenManager } from "./auth/token-manager.js";
import { getAllTools, routeToolCall } from "./tools/index.js";
import logger from "./utils/logger.js";

/**
 * Atlassian MCP Server
 */
class AtlassianMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "atlassian-mcp",
        version: "0.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      },
    );

    this.setupHandlers();
    logger.info("Atlassian MCP Server initialized");
  }

  /**
   * Set up MCP request handlers
   */
  private setupHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: this.getTools(),
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      logger.info({ tool: name, args }, "Tool called");

      // Route to appropriate handler
      return this.handleToolCall(name, args || {});
    });
  }

  /**
   * Get list of available tools
   */
  private getTools() {
    return getAllTools();
  }

  /**
   * Handle tool calls
   */
  private async handleToolCall(name: string, args: Record<string, unknown>) {
    try {
      return await routeToolCall(name, args);
    } catch (error) {
      logger.error(
        {
          tool: name,
          error: error instanceof Error ? error.message : String(error),
        },
        "Tool execution error",
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                error: error instanceof Error ? error.message : String(error),
                tool: name,
              },
              null,
              2,
            ),
          },
        ],
        isError: true,
      };
    }
  }

  /**
   * Start the server
   */
  async start(): Promise<void> {
    const transport = new StdioServerTransport();

    await this.server.connect(transport);

    const allTools = this.getTools();
    logger.info(
      {
        config: getSafeConfig(),
        tools: {
          total: allTools.length,
          bitbucket: allTools.filter((t) => t.name.startsWith("bitbucket_")).length,
          jira: allTools.filter((t) => t.name.startsWith("jira_")).length,
          confluence: allTools.filter((t) => t.name.startsWith("confluence_")).length,
        },
      },
      "Server started and listening",
    );
  }
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  // Verify configuration
  logger.info("Starting Atlassian MCP Server...");
  logger.debug({ config: getSafeConfig() }, "Configuration loaded");

  // Verify tokens
  const tokenCheck = tokenManager.verifyTokens();
  if (!tokenCheck.valid) {
    logger.error({ missing: tokenCheck.missing }, "Missing required tokens");
    console.error(`❌ Error: Missing tokens for: ${tokenCheck.missing.join(", ")}`);
    console.error("Please check your .env file and ensure all tokens are configured.\n");
    process.exit(1);
  }

  logger.info("All tokens configured successfully");

  // Start server
  const mcpServer = new AtlassianMCPServer();
  await mcpServer.start();
}

// Start the server
main().catch((error) => {
  logger.error({ error }, "Fatal error starting server");
  console.error("Fatal error:", error);
  process.exit(1);
});
