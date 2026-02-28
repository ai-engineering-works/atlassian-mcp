/**
 * Logging utility using Pino for structured logging
 */

import pino from "pino";
import { config } from "../config.js";

/**
 * Create a Pino logger instance
 */
const logger = pino({
  level: config.server.logLevel,
  transport:
    config.server.debug || config.server.logLevel === "debug"
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        }
      : undefined,
  // Redact sensitive data
  redact: {
    paths: ["*.pat", "*.password", "*.token", "authorization"],
    remove: true,
  },
  serializers: {
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
  },
  // Base context for all logs
  base: {
    service: "atlassian-mcp",
  },
});

/**
 * Create a child logger with additional context
 */
export function createLogger(context: string) {
  return logger.child({ context });
}

/**
 * Default logger export
 */
export default logger;
