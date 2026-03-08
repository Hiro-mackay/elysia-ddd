import { Elysia } from "elysia";
import { Ok, Err } from "../kernel/result";
import { AppError } from "../kernel/appError";

function mapErrorToStatus(error: AppError): number {
  switch (error.code) {
    case "VALIDATION_ERROR":
      return 400;
    case "UNAUTHORIZED":
      return 401;
    case "FORBIDDEN":
      return 403;
    case "NOT_FOUND":
      return 404;
    case "CONFLICT":
      return 409;
    default:
      return 500;
  }
}

export const resultPlugin = new Elysia({ name: "plugin/result" }).mapResponse(
  ({ response, set }) => {
    if (response instanceof Ok) {
      return response.value == null
        ? new Response(null, { status: 204 })
        : Response.json(response.value);
    }

    if (response instanceof Err) {
      const appError = response.error as AppError;
      set.status = mapErrorToStatus(appError);
      return Response.json({
        error: {
          code: appError.code,
          message: appError.message,
          ...(appError.details && { details: appError.details }),
        },
      });
    }
  }
);
