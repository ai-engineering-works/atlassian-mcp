/**
 * Test Connection Script
 * Tests connectivity to all Atlassian services
 */

import { config } from "../src/config.js";
import { tokenManager } from "../src/auth/token-manager.js";
import { bitbucketService } from "../src/services/bitbucket/index.js";
import { jiraService } from "../src/services/jira/index.js";
import { confluenceService } from "../src/services/confluence/index.js";

/**
 * Color codes for terminal output
 */
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
};

/**
 * Print colored message
 */
function print(color: keyof typeof colors, message: string) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Test a service connection
 */
async function testService(
  name: string,
  testFn: () => Promise<unknown>,
): Promise<boolean> {
  try {
    process.stdout.write(`  Testing ${name}... `);
    await testFn();
    print("green", "✓ PASS");
    return true;
  } catch (error) {
    print("red", "✗ FAIL");
    console.error(`    Error: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

/**
 * Main test function
 */
async function main() {
  print("blue", "═══════════════════════════════════════════════════");
  print("blue", "  Atlassian MCP Connection Test");
  print("blue", "═══════════════════════════════════════════════════\n");

  // Verify tokens
  print("bright", "📋 Configuration:");
  console.log(`  Bitbucket: ${config.bitbucket.baseUrl}`);
  console.log(`  Jira:      ${config.jira.baseUrl}`);
  console.log(`  Confluence:${config.confluence.baseUrl}\n`);

  const tokenCheck = tokenManager.verifyTokens();
  if (!tokenCheck.valid) {
    print("red", `✗ Missing tokens: ${tokenCheck.missing.join(", ")}\n`);
    process.exit(1);
  }
  print("green", "✓ All tokens configured\n");

  // Test connections
  print("bright", "🔌 Testing Service Connections:\n");

  const results: Array<{ service: string; success: boolean }> = [];

  // Bitbucket tests
  results.push({
    service: "Bitbucket (List Repositories)",
    success: await testService("Bitbucket", () =>
      bitbucketService.listRepositories({ workspace: config.bitbucket.username }),
    ),
  });

  // Jira tests
  results.push({
    service: "Jira (Get Current User)",
    success: await testService("Jira", () => jiraService.getCurrentUser()),
  });

  results.push({
    service: "Jira (List Projects)",
    success: await testService("Jira", () => jiraService.listProjects()),
  });

  // Confluence tests
  results.push({
    service: "Confluence (List Spaces)",
    success: await testService("Confluence", () => confluenceService.listSpaces()),
  });

  // Summary
  console.log();
  print("bright", "📊 Summary:");
  const passed = results.filter((r) => r.success).length;
  const total = results.length;

  for (const result of results) {
    const icon = result.success ? "✓" : "✗";
    const color = result.success ? "green" : "red";
    print(color, `  ${icon} ${result.service}`);
  }

  console.log();
  if (passed === total) {
    print("green", `✓ All ${total} tests passed!`);
    print("green", "\nThe MCP server is ready to use.");
    process.exit(0);
  } else {
    print("yellow", `\n${passed}/${total} tests passed.`);
    print("red", "\nSome services are not accessible. Please check:");
    print("yellow", "  • Base URLs are correct");
    print("yellow", "  • PATs are valid and have required permissions");
    print("yellow", "  • Network/VPN connectivity for on-premise instances");
    process.exit(1);
  }
}

main().catch((error) => {
  print("red", `\nFatal error: ${error.message}`);
  process.exit(1);
});
