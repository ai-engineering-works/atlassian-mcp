/**
 * Jira MCP Tools
 * Tool definitions and handlers for Jira integration
 */

import { jiraService } from "../services/jira/index.js";

/**
 * Jira tool definitions
 */
export const jiraTools = [
  {
    name: "jira_search_issues",
    description: "Search Jira issues using JQL (Jira Query Language)",
    inputSchema: {
      type: "object",
      properties: {
        jql: {
          type: "string",
          description: "JQL query string (e.g., 'project = PROJ AND status = \"In Progress\"')",
        },
        fields: {
          type: "array",
          items: {
            type: "string",
          },
          description: "Fields to return (optional, defaults to common fields)",
        },
        max_results: {
          type: "number",
          description: "Maximum number of results (default: 50, max: 100)",
        },
        start_at: {
          type: "number",
          description: "Starting index (default: 0, for pagination)",
        },
      },
      required: ["jql"],
    },
  },
  {
    name: "jira_get_issue",
    description: "Get detailed information about a specific Jira issue",
    inputSchema: {
      type: "object",
      properties: {
        issue_id: {
          type: "string",
          description: "Issue ID or key (e.g., 'PROJ-123')",
        },
        fields: {
          type: "array",
          items: {
            type: "string",
          },
          description: "Fields to return (optional, returns all if not specified)",
        },
        expand: {
          type: "array",
          items: {
            type: "string",
          },
          description: "Additional data to expand (e.g., ['transitions', 'changelog'])",
        },
      },
      required: ["issue_id"],
    },
  },
  {
    name: "jira_create_issue",
    description: "Create a new Jira issue",
    inputSchema: {
      type: "object",
      properties: {
        project_key: {
          type: "string",
          description: "Project key (e.g., 'PROJ')",
        },
        issue_type: {
          type: "string",
          description: "Issue type name (e.g., 'Bug', 'Story', 'Task')",
        },
        summary: {
          type: "string",
          description: "Issue summary/title",
        },
        description: {
          type: "string",
          description: "Issue description (optional)",
        },
        priority: {
          type: "string",
          description: "Priority name (e.g., 'High', 'Medium', 'Low')",
        },
        labels: {
          type: "array",
          items: {
            type: "string",
          },
          description: "List of labels (optional)",
        },
        components: {
          type: "array",
          items: {
            type: "string",
          },
          description: "List of component names (optional)",
        },
        assignee: {
          type: "string",
          description: "Username of assignee (optional)",
        },
        reporter: {
          type: "string",
          description: "Username of reporter (optional)",
        },
      },
      required: ["project_key", "issue_type", "summary"],
    },
  },
  {
    name: "jira_update_issue",
    description: "Update an existing Jira issue",
    inputSchema: {
      type: "object",
      properties: {
        issue_id: {
          type: "string",
          description: "Issue ID or key",
        },
        summary: {
          type: "string",
          description: "New summary (optional)",
        },
        description: {
          type: "string",
          description: "New description (optional)",
        },
        priority: {
          type: "string",
          description: "New priority name (optional)",
        },
        labels: {
          type: "array",
          items: {
            type: "string",
          },
          description: "New list of labels (optional)",
        },
        components: {
          type: "array",
          items: {
            type: "string",
          },
          description: "New list of component names (optional)",
        },
        assignee: {
          type: "string",
          description: "Username of new assignee (optional)",
        },
      },
      required: ["issue_id"],
    },
  },
  {
    name: "jira_delete_issue",
    description: "Delete a Jira issue (use with caution)",
    inputSchema: {
      type: "object",
      properties: {
        issue_id: {
          type: "string",
          description: "Issue ID or key",
        },
      },
      required: ["issue_id"],
    },
  },
  {
    name: "jira_add_comment",
    description: "Add a comment to a Jira issue",
    inputSchema: {
      type: "object",
      properties: {
        issue_id: {
          type: "string",
          description: "Issue ID or key",
        },
        body: {
          type: "string",
          description: "Comment content",
        },
        visibility_type: {
          type: "string",
          enum: ["role", "group"],
          description: "Visibility type (optional)",
        },
        visibility_value: {
          type: "string",
          description: "Visibility value (e.g., 'Developers')",
        },
      },
      required: ["issue_id", "body"],
    },
  },
  {
    name: "jira_get_comments",
    description: "Get comments for a Jira issue",
    inputSchema: {
      type: "object",
      properties: {
        issue_id: {
          type: "string",
          description: "Issue ID or key",
        },
        start_at: {
          type: "number",
          description: "Starting index (default: 0)",
        },
        max_results: {
          type: "number",
          description: "Maximum results (default: 50)",
        },
      },
      required: ["issue_id"],
    },
  },
  {
    name: "jira_transition_issue",
    description: "Transition an issue to a new status",
    inputSchema: {
      type: "object",
      properties: {
        issue_id: {
          type: "string",
          description: "Issue ID or key",
        },
        transition: {
          type: "string",
          description: "Name of the transition (e.g., 'Start Progress', 'Done')",
        },
        comment: {
          type: "string",
          description: "Comment to add during transition (optional)",
        },
      },
      required: ["issue_id", "transition"],
    },
  },
  {
    name: "jira_get_transitions",
    description: "Get available transitions for an issue",
    inputSchema: {
      type: "object",
      properties: {
        issue_id: {
          type: "string",
          description: "Issue ID or key",
        },
      },
      required: ["issue_id"],
    },
  },
  {
    name: "jira_list_projects",
    description: "List all Jira projects",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "jira_get_project",
    description: "Get details of a specific Jira project",
    inputSchema: {
      type: "object",
      properties: {
        project_key: {
          type: "string",
          description: "Project key",
        },
      },
      required: ["project_key"],
    },
  },
  {
    name: "jira_get_current_user",
    description: "Get information about the current authenticated user",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "jira_search_users",
    description: "Search for users in Jira",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search query (matches name, email, or display name)",
        },
        max_results: {
          type: "number",
          description: "Maximum results (default: 50)",
        },
        start_at: {
          type: "number",
          description: "Starting index (default: 0)",
        },
      },
      required: ["query"],
    },
  },
];

/**
 * Handle Jira tool calls
 */
export async function handleJiraTool(
  name: string,
  args: Record<string, unknown>,
): Promise<{ content: Array<{ type: string; text: string }> }> {
  try {
    let result: unknown;

    switch (name) {
      case "jira_search_issues":
        result = await jiraService.searchIssues({
          jql: args.jql as string,
          fields: args.fields as string[] | undefined,
          max_results: args.max_results as number | undefined,
          start_at: args.start_at as number | undefined,
          expand: args.expand as string[] | undefined,
        });
        break;

      case "jira_get_issue":
        result = await jiraService.getIssue({
          issue_id: args.issue_id as string,
          fields: args.fields as string[] | undefined,
          expand: args.expand as string[] | undefined,
        });
        break;

      case "jira_create_issue":
        result = await jiraService.createIssue({
          project_key: args.project_key as string,
          issue_type: args.issue_type as string,
          summary: args.summary as string,
          description: args.description as string | undefined,
          priority: args.priority as string | undefined,
          labels: args.labels as string[] | undefined,
          components: args.components as string[] | undefined,
          assignee: args.assignee as string | undefined,
          reporter: args.reporter as string | undefined,
        });
        break;

      case "jira_update_issue":
        result = await jiraService.updateIssue({
          issue_id: args.issue_id as string,
          summary: args.summary as string | undefined,
          description: args.description as string | undefined,
          priority: args.priority as string | undefined,
          labels: args.labels as string[] | undefined,
          components: args.components as string[] | undefined,
          assignee: args.assignee as string | undefined,
        });
        result = { message: "Issue updated successfully", issue_id: args.issue_id };
        break;

      case "jira_delete_issue":
        await jiraService.deleteIssue({
          issue_id: args.issue_id as string,
        });
        result = { message: "Issue deleted successfully", issue_id: args.issue_id };
        break;

      case "jira_add_comment":
        result = await jiraService.addComment({
          issue_id: args.issue_id as string,
          body: args.body as string,
          visibility:
            args.visibility_type && args.visibility_value
              ? {
                  type: args.visibility_type as "role" | "group",
                  value: args.visibility_value as string,
                }
              : undefined,
        });
        break;

      case "jira_get_comments":
        result = await jiraService.getComments({
          issue_id: args.issue_id as string,
          start_at: args.start_at as number | undefined,
          max_results: args.max_results as number | undefined,
        });
        break;

      case "jira_transition_issue":
        await jiraService.transitionIssue({
          issue_id: args.issue_id as string,
          transition: args.transition as string,
          comment: args.comment as string | undefined,
        });
        result = { message: "Issue transitioned successfully", issue_id: args.issue_id };
        break;

      case "jira_get_transitions":
        result = await jiraService.getTransitions({
          issue_id: args.issue_id as string,
        });
        break;

      case "jira_list_projects":
        result = await jiraService.listProjects();
        break;

      case "jira_get_project":
        result = await jiraService.getProject({
          project_key: args.project_key as string,
        });
        break;

      case "jira_get_current_user":
        result = await jiraService.getCurrentUser();
        break;

      case "jira_search_users":
        result = await jiraService.searchUsers({
          query: args.query as string,
          max_results: args.max_results as number | undefined,
          start_at: args.start_at as number | undefined,
        });
        break;

      default:
        throw new Error(`Unknown Jira tool: ${name}`);
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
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
    };
  }
}
