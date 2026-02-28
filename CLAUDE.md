# Atlassian MCP Server - Implementation Reference

**Project:** atlassian-mcp
**Location:** `/Users/superdeveloper/dev/atlassian-mcp/`
**Purpose:** MCP server for Bitbucket, Jira, and Confluence integration with Claude Code

---

## Quick Reference

| Aspect | Details |
|--------|---------|
| **Language** | TypeScript (ESM) |
| **Runtime** | Node.js 20+ |
| **MCP SDK** | `@modelcontextprotocol/sdk` |
| **HTTP Client** | Axios with retry logic |
| **Logging** | Pino (structured, auto-redacts secrets) |
| **Config** | Zod-validated environment variables |
| **Auth** | Personal Access Tokens (PAT) - Basic Auth |
| **Services** | Bitbucket (10 tools), Jira (13 tools), Confluence (10 tools) |

---

## File Structure

```
atlassian-mcp/
├── package.json
├── tsconfig.json
├── .env.example              # Configuration template
├── .gitignore
├── README.md
├── CLAUDE.md                 # This file - implementation reference
├── src/
│   ├── index.ts              # MCP server entry point, tool routing
│   ├── config.ts             # Zod-based config validation
│   ├── auth/
│   │   ├── token-manager.ts  # PAT storage/retrieval (singleton)
│   │   └── auth-header.ts    # Auth header builders per service
│   ├── client/
│   │   └── http-client.ts    # Axios wrapper with retry/backoff
│   ├── services/
│   │   ├── base.ts           # Base service class (URL builder, error handling)
│   │   ├── bitbucket/
│   │   │   └── index.ts      # Bitbucket API client (singleton)
│   │   ├── jira/
│   │   │   └── index.ts      # Jira API client (singleton)
│   │   └── confluence/
│   │       └── index.ts      # Confluence API client (singleton)
│   ├── tools/
│   │   ├── index.ts          # Tool registry and routing
│   │   ├── bitbucket.ts      # Bitbucket tool definitions + handlers
│   │   ├── jira.ts           # Jira tool definitions + handlers
│   │   └── confluence.ts     # Confluence tool definitions + handlers
│   ├── types/
│   │   ├── bitbucket.ts      # Bitbucket TypeScript types
│   │   ├── jira.ts           # Jira TypeScript types
│   │   └── confluence.ts     # Confluence TypeScript types
│   └── utils/
│       └── logger.ts         # Pino logger factory
├── scripts/
│   ├── setup-tokens.ts       # Interactive token setup
│   └── test-connection.ts    # Connectivity test script
└── tests/
    ├── unit/
    ├── integration/
    └── fixtures/
```

---

## Architecture Patterns

### 1. Service Pattern (Singleton)

Each service extends `BaseService` and exports a singleton:

```typescript
// src/services/bitbucket/index.ts
export class BitbucketService extends BaseService {
  constructor() {
    const httpClient = axios.create({
      ...bitbucketHttpClient.defaults,
      headers: {
        ...bitbucketHttpClient.defaults.headers,
        Authorization: getBitbucketAuthHeader(),
      },
    });
    super(httpClient, config.bitbucket.baseUrl, "bitbucket");
  }

  async listRepositories(options: { workspace: string }) {
    // Implementation
  }
}

export const bitbucketService = new BitbucketService();
```

### 2. Tool Handler Pattern

Each service has a tool file with:
1. Tool definitions (inputSchema, description)
2. Handler function that routes to service methods

```typescript
// src/tools/bitbucket.ts
export const bitbucketTools = [
  {
    name: "bitbucket_list_repositories",
    description: "...",
    inputSchema: { type: "object", properties: {...}, required: [...] },
  },
  // ... more tools
];

export async function handleBitbucketTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "bitbucket_list_repositories":
      result = await bitbucketService.listRepositories(args);
      break;
    // ... more cases
  }
  return { content: [{ type: "text", text: JSON.stringify(result) }] };
}
```

### 3. Logger API (Pino)

**IMPORTANT:** Pino takes (obj, msg) not (msg, obj):

```typescript
// ❌ WRONG
logger.debug("Message", { data });

// ✅ CORRECT
logger.debug({ data }, "Message");
```

### 4. Auth Header Formats

| Service | Format |
|---------|--------|
| **Bitbucket** | `Basic base64(username:PAT)` |
| **Jira** | `Basic base64(email:PAT)` |
| **Confluence** | `Basic base64(email:PAT)` |

---

## Configuration Schema

```typescript
// .env required variables
BITBUCKET_BASE_URL=https://bitbucket.company.com
BITBUCKET_USERNAME=workspace
BITBUCKET_PAT=token

JIRA_BASE_URL=https://jira.company.com
JIRA_EMAIL=user@company.com
JIRA_PAT=token

CONFLUENCE_BASE_URL=https://confluence.company.com
CONFLUENCE_EMAIL=user@company.com
CONFLUENCE_PAT=token

// Optional
LOG_LEVEL=info          // trace|debug|info|warn|error|silent
REQUEST_TIMEOUT=30000   // milliseconds
DEBUG=false             // enables pretty logging
```

---

## Tool Inventory

### Bitbucket (10 tools)

| Tool | Method | Endpoint Pattern |
|------|--------|------------------|
| `bitbucket_list_repositories` | GET | `/repositories/{workspace}` |
| `bitbucket_get_repository` | GET | `/repositories/{workspace}/{slug}` |
| `bitbucket_list_pull_requests` | GET | `/repositories/{workspace}/{slug}/pullrequests` |
| `bitbucket_get_pull_request` | GET | `/repositories/{workspace}/{slug}/pullrequests/{id}` |
| `bitbucket_create_pull_request` | POST | `/repositories/{workspace}/{slug}/pullrequests` |
| `bitbucket_merge_pull_request` | POST | `/repositories/{workspace}/{slug}/pullrequests/{id}/merge` |
| `bitbucket_add_comment` | POST | `/repositories/{workspace}/{slug}/pullrequests/{id}/comments` |
| `bitbucket_list_comments` | GET | `/repositories/{workspace}/{slug}/pullrequests/{id}/comments` |
| `bitbucket_list_pipelines` | GET | `/repositories/{workspace}/{slug}/pipelines` |
| `bitbucket_trigger_pipeline` | POST | `/repositories/{workspace}/{slug}/pipelines` |

### Jira (13 tools)

| Tool | Method | Endpoint Pattern |
|------|--------|------------------|
| `jira_search_issues` | POST | `/rest/api/3/search` |
| `jira_get_issue` | GET | `/rest/api/3/issue/{id}` |
| `jira_create_issue` | POST | `/rest/api/3/issue` |
| `jira_update_issue` | PUT | `/rest/api/3/issue/{id}` |
| `jira_delete_issue` | DELETE | `/rest/api/3/issue/{id}` |
| `jira_add_comment` | POST | `/rest/api/3/issue/{id}/comment` |
| `jira_get_comments` | GET | `/rest/api/3/issue/{id}/comment` |
| `jira_transition_issue` | POST | `/rest/api/3/issue/{id}/transitions` |
| `jira_get_transitions` | GET | `/rest/api/3/issue/{id}/transitions` |
| `jira_list_projects` | GET | `/rest/api/3/project` |
| `jira_get_project` | GET | `/rest/api/3/project/{key}` |
| `jira_get_current_user` | GET | `/rest/api/3/myself` |
| `jira_search_users` | GET | `/rest/api/3/user/search` |

### Confluence (10 tools)

| Tool | Method | Endpoint Pattern |
|------|--------|------------------|
| `confluence_get_page` | GET | `/wiki/api/v2/pages/{id}` |
| `confluence_get_page_by_title` | GET | `/wiki/api/v2/search` (CQL) |
| `confluence_create_page` | POST | `/wiki/api/v2/pages` |
| `confluence_update_page` | PUT | `/wiki/api/v2/pages/{id}` |
| `confluence_delete_page` | DELETE | `/wiki/api/v2/pages/{id}` |
| `confluence_list_pages` | GET | `/wiki/api/v2/spaces/{id}/pages` |
| `confluence_get_child_pages` | GET | `/wiki/api/v2/pages/{id}/children` |
| `confluence_list_spaces` | GET | `/wiki/api/v2/spaces` |
| `confluence_get_space` | GET | `/wiki/api/v2/spaces/{id}` |
| `confluence_search` | GET | `/wiki/api/v2/search` |

---

## Adding New Tools

### Step 1: Add to Service Class

```typescript
// src/services/[service]/index.ts
async myNewMethod(options: { param1: string }): Promise<ReturnType> {
  const { param1 } = options;
  const url = this.buildUrl(`/api/endpoint`, { param: param1 });

  this.logger.debug({ param1 }, "Doing something");

  const response = await this.handleRequest(() => this.httpClient.get(url));
  return response.data;
}
```

### Step 2: Add Tool Definition

```typescript
// src/tools/[service].ts
export const serviceTools = [
  // ... existing tools
  {
    name: "service_new_tool",
    description: "Does something new",
    inputSchema: {
      type: "object",
      properties: {
        param1: { type: "string", description: "Parameter" },
      },
      required: ["param1"],
    },
  },
];
```

### Step 3: Add Handler Case

```typescript
// src/tools/[service].ts - handler function
export async function handleServiceTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    // ... existing cases
    case "service_new_tool":
      result = await service.myNewMethod({
        param1: args.param1 as string,
      });
      break;
  }
  // ... return
}
```

### Step 4: Rebuild

```bash
npm run build
```

---

## Common Issues & Solutions

### Issue: "401 Unauthorized"
- **Cause:** Invalid PAT or wrong username/email
- **Fix:** Verify token, check `BITBUCKET_USERNAME` matches workspace

### Issue: "429 Rate Limit"
- **Cause:** Too many requests
- **Fix:** HTTP client auto-retries with exponential backoff

### Issue: "Connection Refused"
- **Cause:** VPN not connected, wrong URL, or firewall
- **Fix:** Verify URLs, check network connectivity

### Issue: TypeScript build errors with logger
- **Cause:** Using `logger.debug("msg", {obj})` instead of `logger.debug({obj}, "msg")`
- **Fix:** Swap arguments - object first, message second

---

## Testing

### Test Connection
```bash
npm run test-connection
```

Tests:
- Bitbucket: List repositories
- Jira: Get current user, list projects
- Confluence: List spaces

### Manual Tool Test

After adding to Claude Code MCP config:
```bash
# In Claude Code
"List all Jira projects"
"Search for open issues in project PROJ"
"Create a Confluence page in space XYZ"
```

---

## Development Workflow

### 1. Make Changes
```bash
cd /Users/superdeveloper/dev/atlassian-mcp
# Edit files...
```

### 2. Build
```bash
npm run build
```

### 3. Test Connection
```bash
npm run test-connection
```

### 4. Restart Claude Code
MCP server loads on startup - restart to pick up changes.

---

## Key Files to Reference

| When working on... | Read this file |
|-------------------|----------------|
| Adding new service | `src/services/base.ts` |
| Adding new tools | `src/tools/bitbucket.ts` (example) |
| API endpoints | Service-specific types in `src/types/` |
| Config changes | `src/config.ts` |
| Auth issues | `src/auth/auth-header.ts` |
| Retry logic | `src/client/http-client.ts` |

---

## API Version Reference

| Service | API Version | Docs |
|---------|-------------|------|
| **Bitbucket** | v2.0 | `/2.0/` prefix |
| **Jira** | v3 | `/rest/api/3/` prefix |
| **Confluence** | v2 | `/wiki/api/v2/` prefix |

---

## Type Safety Notes

- All tool inputs use Zod-like schemas in `inputSchema`
- Service methods return typed interfaces from `src/types/`
- Use `as` type assertions when extracting from `args` in handlers
- Jira API uses document structure for descriptions - use `convertToDocStructure()`

---

## Optimizing for Token Usage

When asking Claude to enhance this MCP server:

1. **Reference this file first** - "See CLAUDE.md in atlassian-mcp"
2. **Specify target** - "Add a tool for X to Bitbucket service"
3. **Include relevant spec** - "API endpoint is GET /repositories/{workspace}/forks"
4. **Request minimal changes** - "Only modify files necessary for X"

This avoids re-reading the entire codebase.
