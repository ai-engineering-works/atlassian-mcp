# Atlassian MCP Server

A Model Context Protocol (MCP) server for integrating Claude Code with Atlassian services: **Bitbucket**, **Jira**, and **Confluence**.

## Features

- ✅ **Bitbucket Integration** - Manage repositories, pull requests, and pipelines
- ✅ **Jira Integration** - Create, search, and manage issues
- ✅ **Confluence Integration** - Access and update documentation
- 🔐 **PAT Authentication** - Uses Personal Access Tokens (no OAuth required)
- 🔄 **Automatic Retries** - Handles rate limits and transient failures
- 📝 **Structured Logging** - Debug with confidence
- 🏢 **On-Premise Support** - Works with self-hosted Atlassian installations

## Installation

```bash
npm install -g atlassian-mcp
```

Or build from source:

```bash
git clone https://github.com/your-org/atlassian-mcp
cd atlassian-mcp
npm install
npm run build
```

## Configuration

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Edit `.env` with your Atlassian credentials:

```bash
# Bitbucket (on-premise)
BITBUCKET_BASE_URL=https://bitbucket.company.com
BITBUCKET_USERNAME=your-workspace
BITBUCKET_PAT=your_pat_here

# Jira (on-premise)
JIRA_BASE_URL=https://jira.company.com
JIRA_EMAIL=your-email@company.com
JIRA_PAT=your_pat_here

# Confluence (on-premise)
CONFLUENCE_BASE_URL=https://confluence.company.com
CONFLUENCE_EMAIL=your-email@company.com
CONFLUENCE_PAT=your_pat_here
```

## Claude Code Setup

Add to `~/.config/claude/mcp.json`:

```json
{
  "mcpServers": {
    "atlassian": {
      "command": "node",
      "args": ["/path/to/atlassian-mcp/dist/index.js"],
      "env": {
        "BITBUCKET_BASE_URL": "${BITBUCKET_BASE_URL}",
        "BITBUCKET_USERNAME": "${BITBUCKET_USERNAME}",
        "BITBUCKET_PAT": "${BITBUCKET_PAT}",
        "JIRA_BASE_URL": "${JIRA_BASE_URL}",
        "JIRA_EMAIL": "${JIRA_EMAIL}",
        "JIRA_PAT": "${JIRA_PAT}",
        "CONFLUENCE_BASE_URL": "${CONFLUENCE_BASE_URL}",
        "CONFLUENCE_EMAIL": "${CONFLUENCE_EMAIL}",
        "CONFLUENCE_PAT": "${CONFLUENCE_PAT}"
      }
    }
  }
}
```

## Available Tools

### Bitbucket (5 tools)

| Tool | Description |
|------|-------------|
| `bitbucket_list_repositories` | List all repositories in a workspace |
| `bitbucket_get_repository` | Get repository details |
| `bitbucket_create_pull_request` | Create a new pull request |
| `bitbucket_merge_pull_request` | Merge a pull request |
| `bitbucket_add_comment` | Add comment to pull request |

### Jira (6 tools)

| Tool | Description |
|------|-------------|
| `jira_search_issues` | Search issues using JQL |
| `jira_get_issue` | Get issue details |
| `jira_create_issue` | Create a new issue |
| `jira_update_issue` | Update existing issue |
| `jira_add_comment` | Add comment to issue |
| `jira_list_projects` | List all projects |

### Confluence (5 tools)

| Tool | Description |
|------|-------------|
| `confluence_get_page` | Get page content |
| `confluence_create_page` | Create a new page |
| `confluence_update_page` | Update existing page |
| `confluence_search` | Search content using CQL |
| `confluence_list_spaces` | List all spaces |

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Security

- **Never commit** `.env` file to version control
- Use **minimal PAT permissions** required for your use case
- Rotate tokens regularly (recommended: every 90 days)
- Tokens are redacted from logs automatically

## Troubleshooting

### 401 Unauthorized
- Verify PAT is valid and not expired
- Check token has required permissions

### 403 Forbidden
- Token lacks required permissions
- Check workspace/project access

### 429 Rate Limit
- Server implements automatic backoff
- Consider reducing request frequency

### Connection Refused
- Verify VPN/network connectivity for on-premise installations
- Check base URLs are correct

## License

MIT

## Contributing

Contributions welcome! Please read our contributing guidelines.
