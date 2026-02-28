/**
 * Jira Service
 * Handles API interactions with Jira
 */

import axios from "axios";
import { config } from "../../config.js";
import { jiraHttpClient } from "../../client/http-client.js";
import { getJiraAuthHeader } from "../../auth/auth-header.js";
import { BaseService } from "../base.js";
import type {
  JiraIssue,
  JiraProject,
  JiraUser,
  JiraComment,
  JiraSearchResponse,
  JiraDocStructure,
  CreateIssueOptions,
  UpdateIssueOptions,
  AddCommentOptions,
  TransitionIssueOptions,
  SearchIssuesOptions,
} from "../../types/jira.js";

/**
 * Jira API Service
 */
export class JiraService extends BaseService {
  constructor() {
    const httpClient = axios.create({
      ...jiraHttpClient.defaults,
      headers: {
        ...jiraHttpClient.defaults.headers,
        Authorization: getJiraAuthHeader(),
      },
    });
    super(httpClient, config.jira.baseUrl, "jira");
  }

  /**
   * Search issues using JQL
   */
  async searchIssues(
    options: SearchIssuesOptions,
  ): Promise<JiraSearchResponse> {
    const {
      jql,
      fields = ["summary", "status", "issuetype", "priority", "created", "updated"],
      max_results = 50,
      start_at = 0,
      expand,
    } = options;

    const url = this.buildUrl("/rest/api/3/search");

    const body: Record<string, unknown> = {
      jql,
      fields,
      maxResults: max_results,
      startAt: start_at,
    };

    if (expand && expand.length > 0) {
      body.expand = expand.join(",");
    }

    this.logger.debug({ jql, max_results });

    const response = await this.handleRequest(() => this.httpClient.post(url, body));

    return response.data;
  }

  /**
   * Get issue by ID or key
   */
  async getIssue(options: {
    issue_id: string;
    fields?: string[];
    expand?: string[];
  }): Promise<JiraIssue> {
    const { issue_id, fields, expand } = options;

    const queryParams: Record<string, string> = {};

    if (fields && fields.length > 0) {
      queryParams.fields = fields.join(",");
    }

    if (expand && expand.length > 0) {
      queryParams.expand = expand.join(",");
    }

    const url = this.buildUrl(`/rest/api/3/issue/${issue_id}`, queryParams);

    this.logger.debug({ issue_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Create a new issue
   */
  async createIssue(options: CreateIssueOptions): Promise<JiraIssue> {
    const {
      project_key,
      issue_type,
      summary,
      description,
      priority,
      labels,
      components,
      assignee,
      reporter,
    } = options;

    const url = this.buildUrl("/rest/api/3/issue");

    const fields: Record<string, unknown> = {
      project: {
        key: project_key,
      },
      issuetype: {
        name: issue_type,
      },
      summary,
    };

    if (description) {
      fields.description = this.convertToDocStructure(description);
    }

    if (priority) {
      fields.priority = {
        name: priority,
      };
    }

    if (labels && labels.length > 0) {
      fields.labels = labels;
    }

    if (components && components.length > 0) {
      fields.components = components.map((name) => ({ name }));
    }

    if (assignee) {
      fields.assignee = {
        name: assignee,
      };
    }

    if (reporter) {
      fields.reporter = {
        name: reporter,
      };
    }

    const body = { fields };

    this.logger.debug({ project_key, issue_type, summary });

    const response = await this.handleRequest(() => this.httpClient.post(url, body));

    return response.data;
  }

  /**
   * Update an existing issue
   */
  async updateIssue(options: UpdateIssueOptions): Promise<void> {
    const {
      issue_id,
      summary,
      description,
      priority,
      labels,
      components,
      assignee,
    } = options;

    const url = this.buildUrl(`/rest/api/3/issue/${issue_id}`);

    const fields: Record<string, unknown> = {};

    if (summary) {
      fields.summary = summary;
    }

    if (description) {
      fields.description = this.convertToDocStructure(description);
    }

    if (priority) {
      fields.priority = {
        name: priority,
      };
    }

    if (labels) {
      fields.labels = labels;
    }

    if (components) {
      fields.components = components.map((name) => ({ name }));
    }

    if (assignee) {
      fields.assignee = {
        name: assignee,
      };
    }

    const body = { fields };

    this.logger.debug({ issue_id });

    await this.handleRequest(() => this.httpClient.put(url, body));
  }

  /**
   * Delete an issue
   */
  async deleteIssue(options: { issue_id: string }): Promise<void> {
    const { issue_id } = options;

    const url = this.buildUrl(`/rest/api/3/issue/${issue_id}`);

    this.logger.debug({ issue_id });

    await this.handleRequest(() => this.httpClient.delete(url));
  }

  /**
   * Add comment to issue
   */
  async addComment(options: AddCommentOptions): Promise<JiraComment> {
    const { issue_id, body: commentBody, visibility } = options;

    const url = this.buildUrl(`/rest/api/3/issue/${issue_id}/comment`);

    const body: Record<string, unknown> = {
      body: this.convertToDocStructure(commentBody),
    };

    if (visibility) {
      body.visibility = visibility;
    }

    this.logger.debug({ issue_id });

    const response = await this.handleRequest(() => this.httpClient.post(url, body));

    return response.data;
  }

  /**
   * Get comments for an issue
   */
  async getComments(options: {
    issue_id: string;
    start_at?: number;
    max_results?: number;
  }): Promise<{ comments: JiraComment[]; startAt: number; maxResults: number; total: number }> {
    const { issue_id, start_at = 0, max_results = 50 } = options;

    const url = this.buildUrl(`/rest/api/3/issue/${issue_id}/comment`, {
      startAt: start_at,
      maxResults: max_results,
    });

    this.logger.debug({ issue_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Transition issue to new status
   */
  async transitionIssue(options: TransitionIssueOptions): Promise<void> {
    const { issue_id, transition, comment, fields } = options;

    const url = this.buildUrl(`/rest/api/3/issue/${issue_id}/transitions`);

    const body: Record<string, unknown> = {
      transition: {
        name: transition,
      },
    };

    if (comment) {
      body.update = {
        comment: [
          {
            add: {
              body: this.convertToDocStructure(comment),
            },
          },
        ],
      };
    }

    if (fields) {
      body.fields = fields;
    }

    this.logger.debug({ issue_id, transition });

    await this.handleRequest(() => this.httpClient.post(url, body));
  }

  /**
   * Get available transitions for an issue
   */
  async getTransitions(options: {
    issue_id: string;
  }): Promise<{ transitions: Array<{ id: string; name: string }> }> {
    const { issue_id } = options;

    const url = this.buildUrl(`/rest/api/3/issue/${issue_id}/transitions`);

    this.logger.debug({ issue_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * List projects
   */
  async listProjects(): Promise<JiraProject[]> {
    const url = this.buildUrl("/rest/api/3/project");

    this.logger.debug("Listing projects");

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Get project details
   */
  async getProject(options: {
    project_key: string;
  }): Promise<JiraProject> {
    const { project_key } = options;

    const url = this.buildUrl(`/rest/api/3/project/${project_key}`);

    this.logger.debug({ project_key });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<JiraUser> {
    const url = this.buildUrl("/rest/api/3/myself");

    this.logger.debug("Getting current user");

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Search users
   */
  async searchUsers(options: {
    query: string;
    max_results?: number;
    start_at?: number;
  }): Promise<JiraUser[]> {
    const { query, max_results = 50, start_at = 0 } = options;

    const url = this.buildUrl("/rest/api/3/user/search", {
      query,
      maxResults: max_results,
      startAt: start_at,
    });

    this.logger.debug({ query });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Convert plain text to Jira document structure
   */
  private convertToDocStructure(text: string): JiraDocStructure {
    return {
      version: 1,
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text,
            },
          ],
        },
      ],
    };
  }
}

/**
 * Singleton instance
 */
export const jiraService = new JiraService();
