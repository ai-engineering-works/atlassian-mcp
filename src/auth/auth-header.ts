/**
 * Authentication header builders for each Atlassian service
 * Each service uses different auth formats
 */

import { tokenManager } from "./token-manager.js";

/**
 * Encode credentials to Base64
 */
function base64Encode(value: string): string {
  return Buffer.from(value).toString("base64");
}

/**
 * Bitbucket uses Basic Auth with username:PAT
 */
export function getBitbucketAuthHeader(): string {
  const tokenInfo = tokenManager.getToken("bitbucket");
  if (!tokenInfo) {
    throw new Error("Bitbucket token not configured");
  }

  const credentials = `${tokenInfo.context}:${tokenInfo.token}`;
  const encoded = base64Encode(credentials);

  return `Basic ${encoded}`;
}

/**
 * Jira uses Bearer token with email:token format
 */
export function getJiraAuthHeader(): string {
  const tokenInfo = tokenManager.getToken("jira");
  if (!tokenInfo) {
    throw new Error("Jira token not configured");
  }

  const credentials = `${tokenInfo.context}:${tokenInfo.token}`;
  const encoded = base64Encode(credentials);

  return `Basic ${encoded}`;
}

/**
 * Confluence uses Bearer token with email:token format (same as Jira)
 */
export function getConfluenceAuthHeader(): string {
  const tokenInfo = tokenManager.getToken("confluence");
  if (!tokenInfo) {
    throw new Error("Confluence token not configured");
  }

  const credentials = `${tokenInfo.context}:${tokenInfo.token}`;
  const encoded = base64Encode(credentials);

  return `Basic ${encoded}`;
}

/**
 * Get auth header for any service
 */
export function getAuthHeader(
  service: "bitbucket" | "jira" | "confluence",
): string {
  switch (service) {
    case "bitbucket":
      return getBitbucketAuthHeader();
    case "jira":
      return getJiraAuthHeader();
    case "confluence":
      return getConfluenceAuthHeader();
    default:
      throw new Error(`Unknown service: ${service}`);
  }
}
