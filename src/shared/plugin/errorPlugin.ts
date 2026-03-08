import { Elysia } from "elysia";

export const errorPlugin = new Elysia({ name: "plugin/error" }).onError(
  ({ error, set }) => {
    if ("status" in error && typeof error.status === "number") {
      set.status = error.status;
      return {
        error: { code: "HTTP_ERROR", message: error.message },
      };
    }

    set.status = 500;
    return {
      error: { code: "INTERNAL_ERROR", message: "Internal server error" },
    };
  }
);
