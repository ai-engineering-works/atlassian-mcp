/**
 * Bitbucket Service
 * Handles API interactions with Bitbucket
 */

import axios from "axios";
import { config } from "../../config.js";
import { bitbucketHttpClient } from "../../client/http-client.js";
import { getBitbucketAuthHeader } from "../../auth/auth-header.js";
import { BaseService } from "../base.js";
import type {
  BitbucketRepository,
  BitbucketPullRequest,
  BitbucketComment,
  BitbucketPipeline,
  BitbucketPaginatedResponse,
  CreatePullRequestOptions,
  MergePullRequestOptions,
  AddCommentOptions,
} from "../../types/bitbucket.js";

/**
 * Bitbucket API Service
 */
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

  /**
   * List repositories in a workspace
   */
  async listRepositories(options: {
    workspace: string;
    role?: "member" | "contributor" | "admin" | "owner";
    page?: number;
    pagelen?: number;
  }): Promise<BitbucketPaginatedResponse<BitbucketRepository>> {
    const { workspace, role, page = 1, pagelen = 50 } = options;

    const queryParams: Record<string, string | number> = {
      page,
      pagelen,
    };

    if (role) {
      queryParams.role = role;
    }

    const url = this.buildUrl(`/repositories/${workspace}`, queryParams);

    this.logger.debug({ workspace, role }, "Listing repositories");

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Get repository details
   */
  async getRepository(options: {
    workspace: string;
    slug: string;
  }): Promise<BitbucketRepository> {
    const { workspace, slug } = options;

    const url = this.buildUrl(`/repositories/${workspace}/${slug}`);

    this.logger.debug({ workspace, slug }, "Getting repository");

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * List pull requests
   */
  async listPullRequests(options: {
    workspace: string;
    slug: string;
    state?: "OPEN" | "MERGED" | "DECLINED" | "SUPERSEDED";
    page?: number;
    pagelen?: number;
  }): Promise<BitbucketPaginatedResponse<BitbucketPullRequest>> {
    const { workspace, slug, state, page = 1, pagelen = 50 } = options;

    const queryParams: Record<string, string | number> = {
      page,
      pagelen,
    };

    if (state) {
      queryParams.state = state;
    }

    const url = this.buildUrl(`/repositories/${workspace}/${slug}/pullrequests`, queryParams);

    this.logger.debug({ workspace, slug, state });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Get pull request details
   */
  async getPullRequest(options: {
    workspace: string;
    slug: string;
    pull_request_id: number;
  }): Promise<BitbucketPullRequest> {
    const { workspace, slug, pull_request_id } = options;

    const url = this.buildUrl(
      `/repositories/${workspace}/${slug}/pullrequests/${pull_request_id}`,
    );

    this.logger.debug({ workspace, slug, pull_request_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Create a pull request
   */
  async createPullRequest(
    options: CreatePullRequestOptions,
  ): Promise<BitbucketPullRequest> {
    const {
      workspace,
      repo: slug,
      title,
      source_branch,
      destination_branch,
      description,
      reviewers,
      close_source_branch = false,
    } = options;

    const url = this.buildUrl(`/repositories/${workspace}/${slug}/pullrequests`);

    const body = {
      title,
      description: description || "",
      source: {
        branch: {
          name: source_branch,
        },
      },
      destination: {
        branch: {
          name: destination_branch,
        },
      },
      close_source_branch,
      reviewers: reviewers?.map((username) => ({ username })),
    };

    this.logger.debug({ workspace, slug, title });

    const response = await this.handleRequest(() => this.httpClient.post(url, body));

    return response.data;
  }

  /**
   * Merge a pull request
   */
  async mergePullRequest(
    options: MergePullRequestOptions,
  ): Promise<BitbucketPullRequest> {
    const {
      workspace,
      repo: slug,
      pull_request_id,
      merge_strategy = "merge_commit",
      close_source_branch = false,
      message,
    } = options;

    const url = this.buildUrl(
      `/repositories/${workspace}/${slug}/pullrequests/${pull_request_id}/merge`,
    );

    const body: Record<string, unknown> = {
      merge_strategy,
      close_source_branch,
    };

    if (message) {
      body.message = message;
    }

    this.logger.debug({ workspace, slug, pull_request_id });

    const response = await this.handleRequest(() => this.httpClient.post(url, body));

    return response.data;
  }

  /**
   * Add comment to pull request
   */
  async addComment(options: AddCommentOptions): Promise<BitbucketComment> {
    const { workspace, repo: slug, pull_request_id, content } = options;

    const url = this.buildUrl(
      `/repositories/${workspace}/${slug}/pullrequests/${pull_request_id}/comments`,
    );

    const body = {
      content: {
        raw: content,
      },
    };

    this.logger.debug({ workspace, slug, pull_request_id });

    const response = await this.handleRequest(() => this.httpClient.post(url, body));

    return response.data;
  }

  /**
   * List comments on pull request
   */
  async listComments(options: {
    workspace: string;
    slug: string;
    pull_request_id: number;
    page?: number;
    pagelen?: number;
  }): Promise<BitbucketPaginatedResponse<BitbucketComment>> {
    const { workspace, slug, pull_request_id, page = 1, pagelen = 50 } = options;

    const url = this.buildUrl(
      `/repositories/${workspace}/${slug}/pullrequests/${pull_request_id}/comments`,
      { page, pagelen },
    );

    this.logger.debug({ workspace, slug, pull_request_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * List pipelines
   */
  async listPipelines(options: {
    workspace: string;
    slug: string;
    page?: number;
    pagelen?: number;
  }): Promise<BitbucketPaginatedResponse<BitbucketPipeline>> {
    const { workspace, slug, page = 1, pagelen = 50 } = options;

    const url = this.buildUrl(`/repositories/${workspace}/${slug}/pipelines`, {
      page,
      pagelen,
    });

    this.logger.debug({ workspace, slug });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Trigger a pipeline
   */
  async triggerPipeline(options: {
    workspace: string;
    slug: string;
    branch?: string;
    commit?: string;
    pattern?: string;
    variables?: Array<{ key: string; value: string }>;
  }): Promise<BitbucketPipeline> {
    const { workspace, slug, branch, commit, pattern, variables } = options;

    const url = this.buildUrl(`/repositories/${workspace}/${slug}/pipelines`);

    const body: Record<string, unknown> = {};

    if (branch) {
      body.target = {
        ref_type: "branch",
        type: "pipeline_ref_target",
        ref_name: branch,
      };
    } else if (commit) {
      body.target = {
        ref_type: "commit",
        type: "pipeline_ref_target",
        hash: commit,
      };
    } else if (pattern) {
      body.target = {
        type: "pattern_ref_target",
        ref_type: "branch",
        pattern,
      };
    }

    if (variables) {
      body.variables = variables;
    }

    this.logger.debug({ workspace, slug });

    const response = await this.handleRequest(() => this.httpClient.post(url, body));

    return response.data;
  }
}

/**
 * Singleton instance
 */
export const bitbucketService = new BitbucketService();
