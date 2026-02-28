/**
 * Bitbucket MCP Tools
 * Tool definitions and handlers for Bitbucket integration
 */

import { bitbucketService } from "../services/bitbucket/index.js";

/**
 * Bitbucket tool definitions
 */
export const bitbucketTools = [
  {
    name: "bitbucket_list_repositories",
    description: "List all repositories in a Bitbucket workspace",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug (e.g., 'my-workspace')",
        },
        role: {
          type: "string",
          enum: ["member", "contributor", "admin", "owner"],
          description: "Filter by role (optional)",
        },
        page: {
          type: "number",
          description: "Page number (default: 1)",
        },
        pagelen: {
          type: "number",
          description: "Number of results per page (default: 50, max: 100)",
        },
      },
      required: ["workspace"],
    },
  },
  {
    name: "bitbucket_get_repository",
    description: "Get details of a specific Bitbucket repository",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        slug: {
          type: "string",
          description: "Repository slug",
        },
      },
      required: ["workspace", "slug"],
    },
  },
  {
    name: "bitbucket_list_pull_requests",
    description: "List pull requests for a repository",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        slug: {
          type: "string",
          description: "Repository slug",
        },
        state: {
          type: "string",
          enum: ["OPEN", "MERGED", "DECLINED", "SUPERSEDED"],
          description: "Filter by state (optional)",
        },
        page: {
          type: "number",
          description: "Page number (default: 1)",
        },
        pagelen: {
          type: "number",
          description: "Number of results per page (default: 50)",
        },
      },
      required: ["workspace", "slug"],
    },
  },
  {
    name: "bitbucket_get_pull_request",
    description: "Get details of a specific pull request",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        slug: {
          type: "string",
          description: "Repository slug",
        },
        pull_request_id: {
          type: "number",
          description: "Pull request ID",
        },
      },
      required: ["workspace", "slug", "pull_request_id"],
    },
  },
  {
    name: "bitbucket_create_pull_request",
    description: "Create a new pull request in Bitbucket",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        repo: {
          type: "string",
          description: "Repository slug",
        },
        title: {
          type: "string",
          description: "Pull request title",
        },
        source_branch: {
          type: "string",
          description: "Source branch name",
        },
        destination_branch: {
          type: "string",
          description: "Destination branch name",
        },
        description: {
          type: "string",
          description: "Pull request description (optional)",
        },
        reviewers: {
          type: "array",
          items: {
            type: "string",
          },
          description: "List of reviewer usernames (optional)",
        },
        close_source_branch: {
          type: "boolean",
          description: "Close source branch after merge (default: false)",
        },
      },
      required: ["workspace", "repo", "title", "source_branch", "destination_branch"],
    },
  },
  {
    name: "bitbucket_merge_pull_request",
    description: "Merge a pull request",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        repo: {
          type: "string",
          description: "Repository slug",
        },
        pull_request_id: {
          type: "number",
          description: "Pull request ID",
        },
        merge_strategy: {
          type: "string",
          enum: ["merge_commit", "squash", "fast_forward"],
          description: "Merge strategy (default: merge_commit)",
        },
        close_source_branch: {
          type: "boolean",
          description: "Close source branch after merge (default: false)",
        },
        message: {
          type: "string",
          description: "Merge commit message (optional)",
        },
      },
      required: ["workspace", "repo", "pull_request_id"],
    },
  },
  {
    name: "bitbucket_add_comment",
    description: "Add a comment to a pull request",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        repo: {
          type: "string",
          description: "Repository slug",
        },
        pull_request_id: {
          type: "number",
          description: "Pull request ID",
        },
        content: {
          type: "string",
          description: "Comment content",
        },
      },
      required: ["workspace", "repo", "pull_request_id", "content"],
    },
  },
  {
    name: "bitbucket_list_comments",
    description: "List comments on a pull request",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        slug: {
          type: "string",
          description: "Repository slug",
        },
        pull_request_id: {
          type: "number",
          description: "Pull request ID",
        },
        page: {
          type: "number",
          description: "Page number (default: 1)",
        },
        pagelen: {
          type: "number",
          description: "Number of results per page (default: 50)",
        },
      },
      required: ["workspace", "slug", "pull_request_id"],
    },
  },
  {
    name: "bitbucket_list_pipelines",
    description: "List pipelines for a repository",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        slug: {
          type: "string",
          description: "Repository slug",
        },
        page: {
          type: "number",
          description: "Page number (default: 1)",
        },
        pagelen: {
          type: "number",
          description: "Number of results per page (default: 50)",
        },
      },
      required: ["workspace", "slug"],
    },
  },
  {
    name: "bitbucket_trigger_pipeline",
    description: "Trigger a pipeline for a branch or commit",
    inputSchema: {
      type: "object",
      properties: {
        workspace: {
          type: "string",
          description: "Workspace slug",
        },
        slug: {
          type: "string",
          description: "Repository slug",
        },
        branch: {
          type: "string",
          description: "Branch name (optional)",
        },
        commit: {
          type: "string",
          description: "Commit hash (optional)",
        },
        pattern: {
          type: "string",
          description: "Branch pattern (optional)",
        },
      },
      required: ["workspace", "slug"],
    },
  },
];

/**
 * Handle Bitbucket tool calls
 */
export async function handleBitbucketTool(
  name: string,
  args: Record<string, unknown>,
): Promise<{ content: Array<{ type: string; text: string }> }> {
  try {
    let result: unknown;

    switch (name) {
      case "bitbucket_list_repositories":
        result = await bitbucketService.listRepositories({
          workspace: args.workspace as string,
          role: args.role as "member" | "contributor" | "admin" | "owner" | undefined,
          page: args.page as number | undefined,
          pagelen: args.pagelen as number | undefined,
        });
        break;

      case "bitbucket_get_repository":
        result = await bitbucketService.getRepository({
          workspace: args.workspace as string,
          slug: args.slug as string,
        });
        break;

      case "bitbucket_list_pull_requests":
        result = await bitbucketService.listPullRequests({
          workspace: args.workspace as string,
          slug: args.slug as string,
          state: args.state as "OPEN" | "MERGED" | "DECLINED" | "SUPERSEDED" | undefined,
          page: args.page as number | undefined,
          pagelen: args.pagelen as number | undefined,
        });
        break;

      case "bitbucket_get_pull_request":
        result = await bitbucketService.getPullRequest({
          workspace: args.workspace as string,
          slug: args.slug as string,
          pull_request_id: args.pull_request_id as number,
        });
        break;

      case "bitbucket_create_pull_request":
        result = await bitbucketService.createPullRequest({
          workspace: args.workspace as string,
          repo: args.repo as string,
          title: args.title as string,
          source_branch: args.source_branch as string,
          destination_branch: args.destination_branch as string,
          description: args.description as string | undefined,
          reviewers: args.reviewers as string[] | undefined,
          close_source_branch: args.close_source_branch as boolean | undefined,
        });
        break;

      case "bitbucket_merge_pull_request":
        result = await bitbucketService.mergePullRequest({
          workspace: args.workspace as string,
          repo: args.repo as string,
          pull_request_id: args.pull_request_id as number,
          merge_strategy: args.merge_strategy as "merge_commit" | "squash" | "fast_forward" | undefined,
          close_source_branch: args.close_source_branch as boolean | undefined,
          message: args.message as string | undefined,
        });
        break;

      case "bitbucket_add_comment":
        result = await bitbucketService.addComment({
          workspace: args.workspace as string,
          repo: args.repo as string,
          pull_request_id: args.pull_request_id as number,
          content: args.content as string,
        });
        break;

      case "bitbucket_list_comments":
        result = await bitbucketService.listComments({
          workspace: args.workspace as string,
          slug: args.slug as string,
          pull_request_id: args.pull_request_id as number,
          page: args.page as number | undefined,
          pagelen: args.pagelen as number | undefined,
        });
        break;

      case "bitbucket_list_pipelines":
        result = await bitbucketService.listPipelines({
          workspace: args.workspace as string,
          slug: args.slug as string,
          page: args.page as number | undefined,
          pagelen: args.pagelen as number | undefined,
        });
        break;

      case "bitbucket_trigger_pipeline":
        result = await bitbucketService.triggerPipeline({
          workspace: args.workspace as string,
          slug: args.slug as string,
          branch: args.branch as string | undefined,
          commit: args.commit as string | undefined,
          pattern: args.pattern as string | undefined,
        });
        break;

      default:
        throw new Error(`Unknown Bitbucket tool: ${name}`);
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
