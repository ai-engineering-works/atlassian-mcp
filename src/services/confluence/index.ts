/**
 * Confluence Service
 * Handles API interactions with Confluence
 */

import axios from "axios";
import { config } from "../../config.js";
import { confluenceHttpClient } from "../../client/http-client.js";
import { getConfluenceAuthHeader } from "../../auth/auth-header.js";
import { BaseService } from "../base.js";
import type {
  ConfluencePage,
  ConfluenceSpace,
  ConfluenceSearchResults,
  ConfluencePageList,
  ConfluenceSpaceList,
  CreatePageOptions,
  UpdatePageOptions,
  SearchOptions,
  GetPageOptions,
  ListPagesOptions,
  ListSpacesOptions,
} from "../../types/confluence.js";

/**
 * Confluence API Service
 */
export class ConfluenceService extends BaseService {
  constructor() {
    const httpClient = axios.create({
      ...confluenceHttpClient.defaults,
      headers: {
        ...confluenceHttpClient.defaults.headers,
        Authorization: getConfluenceAuthHeader(),
      },
    });
    super(httpClient, config.confluence.baseUrl, "confluence");
  }

  /**
   * Get page by ID
   */
  async getPage(options: GetPageOptions): Promise<ConfluencePage> {
    const { page_id, include_content = true, expand } = options;

    const expandList: string[] = [];

    if (include_content) {
      expandList.push("body.storage", "body.view");
    }

    if (expand) {
      expandList.push(...expand);
    }

    const url = this.buildUrl(`/wiki/api/v2/pages/${page_id}`, {
      expand: expandList.join(","),
    });

    this.logger.debug({ page_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Create a new page
   */
  async createPage(options: CreatePageOptions): Promise<ConfluencePage> {
    const { space_id, title, content, parent_id } = options;

    const url = this.buildUrl("/wiki/api/v2/pages");

    const body: Record<string, unknown> = {
      spaceId: space_id,
      title,
      status: "current",
      body: {
        representation: "storage",
        value: content,
      },
    };

    if (parent_id) {
      body.parentId = parent_id;
    }

    this.logger.debug({ space_id, title });

    const response = await this.handleRequest(() => this.httpClient.post(url, body));

    return response.data;
  }

  /**
   * Update an existing page
   */
  async updatePage(options: UpdatePageOptions): Promise<ConfluencePage> {
    const {
      page_id,
      title,
      content,
      version,
      minor_edit = false,
      message,
    } = options;

    const url = this.buildUrl(`/wiki/api/v2/pages/${page_id}`);

    const body: Record<string, unknown> = {
      id: page_id,
      status: "current",
      version: {
        number: version + 1,
        minorEdit: minor_edit,
      },
    };

    if (title) {
      body.title = title;
    }

    if (content) {
      body.body = {
        representation: "storage",
        value: content,
      };
    }

    if (message) {
      (body.version as Record<string, unknown>).message = message;
    }

    this.logger.debug({ page_id });

    const response = await this.handleRequest(() => this.httpClient.put(url, body));

    return response.data;
  }

  /**
   * Delete a page
   */
  async deletePage(options: { page_id: string }): Promise<void> {
    const { page_id } = options;

    const url = this.buildUrl(`/wiki/api/v2/pages/${page_id}`);

    this.logger.debug({ page_id });

    await this.handleRequest(() => this.httpClient.delete(url));
  }

  /**
   * List pages in a space
   */
  async listPages(options: ListPagesOptions): Promise<ConfluencePageList> {
    const {
      space_id,
      limit = 50,
      start = 0,
      sort = "-created",
    } = options;

    const url = this.buildUrl(`/wiki/api/v2/spaces/${space_id}/pages`, {
      limit,
      start,
      sort,
      "body-format": "storage",
    });

    this.logger.debug({ space_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * List spaces
   */
  async listSpaces(options: ListSpacesOptions = {}): Promise<ConfluenceSpaceList> {
    const {
      limit = 50,
      start = 0,
      type,
      status,
    } = options;

    const queryParams: Record<string, string | number> = {
      limit,
      start,
    };

    if (type) {
      queryParams.type = type;
    }

    if (status) {
      queryParams.status = status;
    }

    const url = this.buildUrl("/wiki/api/v2/spaces", queryParams);

    this.logger.debug("Listing spaces");

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Get space details
   */
  async getSpace(options: { space_id: string }): Promise<ConfluenceSpace> {
    const { space_id } = options;

    const url = this.buildUrl(`/wiki/api/v2/spaces/${space_id}`);

    this.logger.debug({ space_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Search content using CQL
   */
  async search(options: SearchOptions): Promise<ConfluenceSearchResults> {
    const {
      query,
      limit = 50,
      start = 0,
      expand,
    } = options;

    const queryParams: Record<string, string | number> = {
      cql: query,
      limit,
      start,
    };

    if (expand && expand.length > 0) {
      queryParams.expand = expand.join(",");
    }

    const url = this.buildUrl("/wiki/api/v2/search", queryParams);

    this.logger.debug({ query });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }

  /**
   * Get page by title
   */
  async getPageByTitle(options: {
    space_id: string;
    title: string;
  }): Promise<ConfluencePage | null> {
    const { space_id, title } = options;

    // Search for page by title in space
    const query = `type=page and space="${space_id}" and title="${title}"`;
    const results = await this.search({ query, limit: 1 });

    if (results.results.length === 0) {
      return null;
    }

    // Get full page details
    return this.getPage({
      page_id: results.results[0].entity.id,
      include_content: true,
    });
  }

  /**
   * Get child pages
   */
  async getChildPages(options: {
    page_id: string;
    limit?: number;
    start?: number;
  }): Promise<ConfluencePageList> {
    const { page_id, limit = 50, start = 0 } = options;

    const url = this.buildUrl(`/wiki/api/v2/pages/${page_id}/children`, {
      limit,
      start,
    });

    this.logger.debug({ page_id });

    const response = await this.handleRequest(() => this.httpClient.get(url));

    return response.data;
  }
}

/**
 * Singleton instance
 */
export const confluenceService = new ConfluenceService();
