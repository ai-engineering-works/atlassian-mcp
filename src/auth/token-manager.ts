/**
 * Token management for Atlassian Personal Access Tokens
 * Handles retrieval and formatting of PATs for authentication
 */

import { config } from "../config.js";
import { createLogger } from "../utils/logger.js";

const logger = createLogger("token-manager");

/**
 * Token information for a service
 */
export interface TokenInfo {
  token: string;
  /** Additional auth context (email, username, etc.) */
  context?: string;
}

/**
 * Token Manager for handling PAT operations
 */
export class TokenManager {
  private tokens: Map<string, TokenInfo>;

  constructor() {
    this.tokens = new Map();
    this.loadTokens();
    logger.debug("TokenManager initialized");
  }

  /**
   * Load tokens from configuration
   */
  private loadTokens(): void {
    // Bitbucket token
    this.tokens.set("bitbucket", {
      token: config.bitbucket.pat,
      context: config.bitbucket.username,
    });

    // Jira token
    this.tokens.set("jira", {
      token: config.jira.pat,
      context: config.jira.email,
    });

    // Confluence token
    this.tokens.set("confluence", {
      token: config.confluence.pat,
      context: config.confluence.email,
    });

    logger.debug(
      {
        services: Array.from(this.tokens.keys()),
      },
      "Tokens loaded from configuration",
    );
  }

  /**
   * Get token for a specific service
   */
  getToken(service: "bitbucket" | "jira" | "confluence"): TokenInfo | undefined {
    const tokenInfo = this.tokens.get(service);
    if (!tokenInfo) {
      logger.warn(`Token not found for service: ${service}`);
      return undefined;
    }
    return tokenInfo;
  }

  /**
   * Get the raw token string for a service
   */
  getTokenString(service: "bitbucket" | "jira" | "confluence"): string | undefined {
    return this.getToken(service)?.token;
  }

  /**
   * Check if a service has a configured token
   */
  hasToken(service: "bitbucket" | "jira" | "confluence"): boolean {
    return this.tokens.has(service) && Boolean(this.tokens.get(service)?.token);
  }

  /**
   * Verify all required tokens are present
   */
  verifyTokens(): { valid: boolean; missing: string[] } {
    const required: Array<"bitbucket" | "jira" | "confluence"> = [
      "bitbucket",
      "jira",
      "confluence",
    ];
    const missing: string[] = [];

    for (const service of required) {
      if (!this.hasToken(service)) {
        missing.push(service);
      }
    }

    return {
      valid: missing.length === 0,
      missing,
    };
  }
}

/**
 * Singleton instance
 */
export const tokenManager = new TokenManager();
