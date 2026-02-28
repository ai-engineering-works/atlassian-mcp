/**
 * Base service class for Atlassian API services
 * Provides common functionality for all service implementations
 */

import axios, { AxiosInstance } from "axios";
import { createLogger } from "../utils/logger.js";

/**
 * Base service class
 */
export abstract class BaseService {
  protected httpClient: AxiosInstance;
  protected baseUrl: string;
  protected logger = createLogger("base-service");

  constructor(httpClient: AxiosInstance, baseUrl: string, serviceName: string) {
    this.httpClient = httpClient;
    this.baseUrl = baseUrl;
    this.logger = createLogger(serviceName);
  }

  /**
   * Build full URL for API endpoint
   */
  protected buildUrl(path: string, queryParams?: Record<string, string | number>): string {
    // Remove leading slash from path if present
    const cleanPath = path.startsWith("/") ? path.slice(1) : path;
    // Remove trailing slash from baseUrl if present
    const cleanBaseUrl = this.baseUrl.endsWith("/") ? this.baseUrl.slice(0, -1) : this.baseUrl;

    let url = `${cleanBaseUrl}/${cleanPath}`;

    // Add query parameters
    if (queryParams && Object.keys(queryParams).length > 0) {
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(queryParams)) {
        searchParams.append(key, String(value));
      }
      url += `?${searchParams.toString()}`;
    }

    return url;
  }

  /**
   * Handle API response with error handling
   */
  protected async handleRequest<T>(requestFn: () => Promise<T>): Promise<T> {
    try {
      return await requestFn();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          {
            status: error.response?.status,
            data: error.response?.data,
            url: error.config?.url,
          },
          "API request failed",
        );
        throw error;
      }
      throw error;
    }
  }

  /**
   * Paginated request handler
   */
  protected async *paginatedRequest<T>({
    path,
    queryParams = {},
    pageSize = 50,
    maxPages = 100,
  }: {
    path: string;
    queryParams?: Record<string, string | number>;
    pageSize?: number;
    maxPages?: number;
  }): AsyncGenerator<T[], void, unknown> {
    let page = 1;
    let hasMore = true;

    while (hasMore && page <= maxPages) {
      const url = this.buildUrl(path, {
        ...queryParams,
        start: ((page - 1) * pageSize).toString(),
        limit: pageSize.toString(),
      });

      const response = await this.httpClient.get(url);
      const data = response.data as { values?: T[]; size?: number; start?: number };

      // Check if there are more results
      const values = data.values || [];
      const total = data.size || 0;
      const currentStart = data.start || 0;
      hasMore = currentStart + values.length < total;

      if (values.length === 0) {
        break;
      }

      yield values;
      page++;
    }
  }
}
