import { Elysia } from "elysia";
import { Ok, Err } from "../kernel/result";
import { AppError, HTTP_STATUS } from "../kernel/appError";
import type { ILogger } from "../application/logger.port";

export function createResultPlugin(logger: ILogger) {
  return new Elysia({ name: "plugin/result" }).mapResponse(
    ({ response, set }) => {
      if (response instanceof Ok) {
        if (response.value == null) {
          return new Response(null, { status: 204 });
        }
        return Response.json(response.value);
      }

      if (response instanceof Err) {
        if (!(response.error instanceof AppError)) {
          logger.error("Non-AppError reached resultPlugin", {
            error: String(response.error),
          });
          set.status = 500;
          return Response.json({
            error: {
              code: "INTERNAL_ERROR",
              message: "Internal server error",
            },
          });
        }

        const appError = response.error;
        set.status = HTTP_STATUS[appError.code];
        return Response.json({
          error: {
            code: appError.code,
            message: appError.message,
            ...(appError.details && { details: appError.details }),
          },
        });
      }
    },
  );
}
