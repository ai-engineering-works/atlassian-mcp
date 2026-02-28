/**
 * Configuration management for Atlassian MCP server
 * Loads and validates environment variables
 */

import dotenv from "dotenv";
import { z } from "zod";

// Load environment variables
dotenv.config();

/**
 * Configuration schema using Zod for validation
 */
const configSchema = z.object({
  // Bitbucket configuration
  bitbucket: z.object({
    baseUrl: z.string().url("BITBUCKET_BASE_URL must be a valid URL"),
    username: z.string().min(1, "BITBUCKET_USERNAME is required"),
    pat: z.string().min(1, "BITBUCKET_PAT is required"),
  }),

  // Jira configuration
  jira: z.object({
    baseUrl: z.string().url("JIRA_BASE_URL must be a valid URL"),
    email: z.string().email("JIRA_EMAIL must be a valid email"),
    pat: z.string().min(1, "JIRA_PAT is required"),
  }),

  // Confluence configuration
  confluence: z.object({
    baseUrl: z.string().url("CONFLUENCE_BASE_URL must be a valid URL"),
    email: z.string().email("CONFLUENCE_EMAIL must be a valid email"),
    pat: z.string().min(1, "CONFLUENCE_PAT is required"),
  }),

  // Server configuration
  server: z.object({
    logLevel: z
      .enum(["trace", "debug", "info", "warn", "error", "silent"])
      .default("info"),
    requestTimeout: z
      .number()
      .int()
      .positive()
      .default(30000),
    debug: z.boolean().default(false),
  }),
});

/**
 * Raw environment configuration
 */
const rawConfig = {
  bitbucket: {
    baseUrl: process.env.BITBUCKET_BASE_URL,
    username: process.env.BITBUCKET_USERNAME,
    pat: process.env.BITBUCKET_PAT,
  },
  jira: {
    baseUrl: process.env.JIRA_BASE_URL,
    email: process.env.JIRA_EMAIL,
    pat: process.env.JIRA_PAT,
  },
  confluence: {
    baseUrl: process.env.CONFLUENCE_BASE_URL,
    email: process.env.CONFLUENCE_EMAIL,
    pat: process.env.CONFLUENCE_PAT,
  },
  server: {
    logLevel: process.env.LOG_LEVEL || "info",
    requestTimeout: process.env.REQUEST_TIMEOUT
      ? parseInt(process.env.REQUEST_TIMEOUT, 10)
      : 30000,
    debug: process.env.DEBUG === "true",
  },
};

/**
 * Validated configuration
 */
export const config = configSchema.parse(rawConfig);

/**
 * Get configuration for debugging (with secrets redacted)
 */
export function getSafeConfig(): Record<string, unknown> {
  return {
    bitbucket: {
      baseUrl: config.bitbucket.baseUrl,
      username: config.bitbucket.username,
      pat: "***REDACTED***",
    },
    jira: {
      baseUrl: config.jira.baseUrl,
      email: config.jira.email,
      pat: "***REDACTED***",
    },
    confluence: {
      baseUrl: config.confluence.baseUrl,
      email: config.confluence.email,
      pat: "***REDACTED***",
    },
    server: config.server,
  };
}

/**
 * Validate configuration on import
 * Will throw if configuration is invalid
 */
try {
  configSchema.parse(rawConfig);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error("❌ Invalid configuration:");
    error.errors.forEach((err) => {
      console.error(`  - ${err.path.join(".")}: ${err.message}`);
    });
    console.error("\nPlease check your .env file and ensure all required values are set.");
    console.error("Copy .env.example to .env and fill in your values.\n");
    process.exit(1);
  }
  throw error;
}
