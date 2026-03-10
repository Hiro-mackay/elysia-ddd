import { Elysia } from "elysia";
import { AppError, HTTP_STATUS } from "../kernel/appError";
import type { ILogger } from "../application/logger.port";

export function createErrorPlugin(logger: ILogger) {
  return new Elysia({ name: "plugin/error" }).onError(({ error, set }) => {
    if (error instanceof AppError) {
      set.status = HTTP_STATUS[error.code];
      return error.toResponse();
    }

    logger.error("Unhandled exception", {
      error: error instanceof Error ? error.message : String(error),
    });

    set.status = 500;
    return AppError.internal().toResponse();
  });
}
