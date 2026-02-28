/**
 * HTTP client wrapper with retry logic, rate limiting, and error handling
 */

import axios, {
  AxiosInstance,
  AxiosError,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { config } from "../config.js";
import { createLogger } from "../utils/logger.js";

/**
 * Retry configuration
 */
interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  retryableStatusCodes: Set<number>;
  retryableErrors: Set<string>;
}

const defaultRetryConfig: RetryConfig = {
  maxRetries: 3,
  retryDelay: 1000, // Base delay in ms
  retryableStatusCodes: new Set([
    408, // Request Timeout
    429, // Too Many Requests
    500, // Internal Server Error
    502, // Bad Gateway
    503, // Service Unavailable
    504, // Gateway Timeout
  ]),
  retryableErrors: new Set([
    "ECONNRESET",
    "ECONNABORTED",
    "ETIMEDOUT",
    "ENOTFOUND",
    "EAI_AGAIN",
  ]),
};

/**
 * Custom error class for Atlassian API errors
 */
export class AtlassianApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public service?: string,
    public originalError?: unknown,
  ) {
    super(message);
    this.name = "AtlassianApiError";
  }
}

/**
 * Calculate exponential backoff delay
 */
function calculateRetryDelay(
  attemptNumber: number,
  baseDelay: number,
): number {
  // Exponential backoff with jitter
  const exponentialDelay = baseDelay * Math.pow(2, attemptNumber - 1);
  const jitter = Math.random() * 0.3 * exponentialDelay; // Add 0-30% jitter
  return Math.min(exponentialDelay + jitter, 30000); // Cap at 30 seconds
}

/**
 * Check if error is retryable
 */
function isRetryableError(
  error: AxiosError,
  retryConfig: RetryConfig,
): boolean {
  // Check status code
  if (error.response) {
    const status = error.response.status;
    if (retryConfig.retryableStatusCodes.has(status)) {
      return true;
    }
  }

  // Check error code (network errors)
  if (error.code && retryConfig.retryableErrors.has(error.code)) {
    return true;
  }

  return false;
}

/**
 * Create HTTP client with retry logic
 */
export function createHttpClient(
  serviceName: string,
  retryConfig: Partial<RetryConfig> = {},
): AxiosInstance {
  const finalRetryConfig = { ...defaultRetryConfig, ...retryConfig };
  const serviceLogger = createLogger(`http-client:${serviceName}`);

  const client = axios.create({
    timeout: config.server.requestTimeout,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  // Request interceptor - logging
  client.interceptors.request.use(
    (request: InternalAxiosRequestConfig) => {
      serviceLogger.debug(
        {
          method: request.method?.toUpperCase(),
          url: request.url,
          headers: {
            ...request.headers,
            authorization: "***REDACTED***",
          },
        },
        "Making request",
      );
      return request;
    },
    (error) => {
      serviceLogger.error({ error }, "Request error");
      return Promise.reject(error);
    },
  );

  // Response interceptor - logging and retry logic
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      serviceLogger.debug(
        {
          status: response.status,
          url: response.config.url,
        },
        "Response received",
      );
      return response;
    },
    async (error: AxiosError) => {
      const request = error.config as AxiosRequestConfig & { _retry?: boolean; _retryCount?: number };

      // Initialize retry counter
      if (!request._retry) {
        request._retry = true;
        request._retryCount = 0;
      }

      // Check if we should retry
      const shouldRetry =
        request._retryCount! < finalRetryConfig.maxRetries &&
        isRetryableError(error, finalRetryConfig);

      if (shouldRetry) {
        request._retryCount = (request._retryCount || 0) + 1;
        const delay = calculateRetryDelay(
          request._retryCount,
          finalRetryConfig.retryDelay,
        );

        serviceLogger.warn(
          {
            attempt: request._retryCount,
            maxRetries: finalRetryConfig.maxRetries,
            delayMs: Math.round(delay),
            url: request.url,
            status: error.response?.status,
            error: error.code,
          },
          "Retrying request",
        );

        // Wait before retrying
        await new Promise((resolve) => setTimeout(resolve, delay));

        // Retry the request
        return client(request);
      }

      // Log final error
      serviceLogger.error(
        {
          attempts: request._retryCount,
          url: request.url,
          status: error.response?.status,
          error: error.message,
        },
        "Request failed after retries",
      );

      // Throw custom error
      throw new AtlassianApiError(
        `API request failed: ${error.message}`,
        error.response?.status,
        serviceName,
        error,
      );
    },
  );

  return client;
}

/**
 * Create HTTP clients for each service
 */
export const bitbucketHttpClient = createHttpClient("bitbucket");
export const jiraHttpClient = createHttpClient("jira");
export const confluenceHttpClient = createHttpClient("confluence");
