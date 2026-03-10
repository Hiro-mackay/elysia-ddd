import { Elysia } from "elysia";
import type { ITokenProvider } from "../../features/auth/application/ports/tokenProvider.port";
import type { ILogger } from "../application/logger.port";
import { AppError } from "../kernel/appError";

export function createAuthGuard(tokenProvider: ITokenProvider, logger: ILogger) {
  return new Elysia({ name: "plugin/auth-guard" })
    .resolve(async ({ headers }) => {
      const auth = headers["authorization"];
      if (!auth?.startsWith("Bearer ")) {
        logger.warn("Auth guard: missing or malformed token");
        throw AppError.unauthorized("Missing token");
      }

      const token = auth.slice(7);
      const payload = await tokenProvider.verify(token);

      if (!payload) {
        logger.warn("Auth guard: invalid or expired token");
        throw AppError.unauthorized("Invalid token");
      }

      return { userId: payload.userId };
    })
    .as("scoped");
}

export type AuthGuard = ReturnType<typeof createAuthGuard>;
