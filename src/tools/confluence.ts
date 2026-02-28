/**
 * Confluence MCP Tools
 * Tool definitions and handlers for Confluence integration
 */

import { confluenceService } from "../services/confluence/index.js";

/**
 * Confluence tool definitions
 */
export const confluenceTools = [
  {
    name: "confluence_get_page",
    description: "Get a Confluence page by ID with optional content",
    inputSchema: {
      type: "object",
      properties: {
        page_id: {
          type: "string",
          description: "Page ID",
        },
        include_content: {
          type: "boolean",
          description: "Include page content (default: true)",
        },
        expand: {
          type: "array",
          items: {
            type: "string",
          },
          description: "Additional fields to expand (e.g., ['version', 'history'])",
        },
      },
      required: ["page_id"],
    },
  },
  {
    name: "confluence_get_page_by_title",
    description: "Get a Confluence page by title within a space",
    inputSchema: {
      type: "object",
      properties: {
        space_id: {
          type: "string",
          description: "Space ID",
        },
        title: {
          type: "string",
          description: "Page title",
        },
      },
      required: ["space_id", "title"],
    },
  },
  {
    name: "confluence_create_page",
    description: "Create a new Confluence page",
    inputSchema: {
      type: "object",
      properties: {
        space_id: {
          type: "string",
          description: "Space ID where the page will be created",
        },
        title: {
          type: "string",
          description: "Page title",
        },
        content: {
          type: "string",
          description: "Page content in Confluence storage format (HTML-like)",
        },
        parent_id: {
          type: "string",
          description: "Parent page ID (optional, creates top-level page if not specified)",
        },
      },
      required: ["space_id", "title", "content"],
    },
  },
  {
    name: "confluence_update_page",
    description: "Update an existing Confluence page",
    inputSchema: {
      type: "object",
      properties: {
        page_id: {
          type: "string",
          description: "Page ID to update",
        },
        title: {
          type: "string",
          description: "New page title (optional)",
        },
        content: {
          type: "string",
          description: "New page content in storage format (optional)",
        },
        version: {
          type: "number",
          description: "Current page version number (required for optimistic locking)",
        },
        minor_edit: {
          type: "boolean",
          description: "Mark as minor edit (default: false)",
        },
        message: {
          type: "string",
          description: "Version message (optional)",
        },
      },
      required: ["page_id"],
    },
  },
  {
    name: "confluence_delete_page",
    description: "Delete a Confluence page (use with caution)",
    inputSchema: {
      type: "object",
      properties: {
        page_id: {
          type: "string",
          description: "Page ID to delete",
        },
      },
      required: ["page_id"],
    },
  },
  {
    name: "confluence_list_pages",
    description: "List pages in a Confluence space",
    inputSchema: {
      type: "object",
      properties: {
        space_id: {
          type: "string",
          description: "Space ID",
        },
        limit: {
          type: "number",
          description: "Maximum results (default: 50)",
        },
        start: {
          type: "number",
          description: "Starting index (default: 0)",
        },
        sort: {
          type: "string",
          enum: ["id", "-id", "title", "-title", "created", "-created", "updated", "-updated"],
          description: "Sort order (default: '-created')",
        },
      },
      required: ["space_id"],
    },
  },
  {
    name: "confluence_get_child_pages",
    description: "Get child pages of a specific page",
    inputSchema: {
      type: "object",
      properties: {
        page_id: {
          type: "string",
          description: "Parent page ID",
        },
        limit: {
          type: "number",
          description: "Maximum results (default: 50)",
        },
        start: {
          type: "number",
          description: "Starting index (default: 0)",
        },
      },
      required: ["page_id"],
    },
  },
  {
    name: "confluence_list_spaces",
    description: "List all Confluence spaces",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Maximum results (default: 50)",
        },
        start: {
          type: "number",
          description: "Starting index (default: 0)",
        },
        type: {
          type: "string",
          enum: ["global", "personal"],
          description: "Filter by space type (optional)",
        },
        status: {
          type: "string",
          enum: ["current", "archived"],
          description: "Filter by status (optional)",
        },
      },
    },
  },
  {
    name: "confluence_get_space",
    description: "Get details of a specific Confluence space",
    inputSchema: {
      type: "object",
      properties: {
        space_id: {
          type: "string",
          description: "Space ID",
        },
      },
      required: ["space_id"],
    },
  },
  {
    name: "confluence_search",
    description: "Search Confluence content using CQL (Confluence Query Language)",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "CQL search query (e.g., 'type=page and text=~\"search term\"')",
        },
        limit: {
          type: "number",
          description: "Maximum results (default: 50)",
        },
        start: {
          type: "number",
          description: "Starting index (default: 0)",
        },
        expand: {
          type: "array",
          items: {
            type: "string",
          },
          description: "Additional fields to expand (e.g., ['body.view', 'metadata'])",
        },
      },
      required: ["query"],
    },
  },
];

/**
 * Handle Confluence tool calls
 */
export async function handleConfluenceTool(
  name: string,
  args: Record<string, unknown>,
): Promise<{ content: Array<{ type: string; text: string }> }> {
  try {
    let result: unknown;

    switch (name) {
      case "confluence_get_page":
        result = await confluenceService.getPage({
          page_id: args.page_id as string,
          include_content: args.include_content as boolean | undefined,
          expand: args.expand as string[] | undefined,
        });
        break;

      case "confluence_get_page_by_title":
        result = await confluenceService.getPageByTitle({
          space_id: args.space_id as string,
          title: args.title as string,
        });
        break;

      case "confluence_create_page":
        result = await confluenceService.createPage({
          space_id: args.space_id as string,
          title: args.title as string,
          content: args.content as string,
          parent_id: args.parent_id as string | undefined,
        });
        break;

      case "confluence_update_page":
        result = await confluenceService.updatePage({
          page_id: args.page_id as string,
          title: args.title as string | undefined,
          content: args.content as string | undefined,
          version: args.version as number,
          minor_edit: args.minor_edit as boolean | undefined,
          message: args.message as string | undefined,
        });
        break;

      case "confluence_delete_page":
        await confluenceService.deletePage({
          page_id: args.page_id as string,
        });
        result = { message: "Page deleted successfully", page_id: args.page_id };
        break;

      case "confluence_list_pages":
        result = await confluenceService.listPages({
          space_id: args.space_id as string,
          limit: args.limit as number | undefined,
          start: args.start as number | undefined,
          sort: args.sort as "id" | "-id" | "title" | "-title" | "created" | "-created" | "updated" | "-updated" | undefined,
        });
        break;

      case "confluence_get_child_pages":
        result = await confluenceService.getChildPages({
          page_id: args.page_id as string,
          limit: args.limit as number | undefined,
          start: args.start as number | undefined,
        });
        break;

      case "confluence_list_spaces":
        result = await confluenceService.listSpaces({
          limit: args.limit as number | undefined,
          start: args.start as number | undefined,
          type: args.type as "global" | "personal" | undefined,
          status: args.status as "current" | "archived" | undefined,
        });
        break;

      case "confluence_get_space":
        result = await confluenceService.getSpace({
          space_id: args.space_id as string,
        });
        break;

      case "confluence_search":
        result = await confluenceService.search({
          query: args.query as string,
          limit: args.limit as number | undefined,
          start: args.start as number | undefined,
          expand: args.expand as string[] | undefined,
        });
        break;

      default:
        throw new Error(`Unknown Confluence tool: ${name}`);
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
