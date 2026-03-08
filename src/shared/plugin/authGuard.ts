import { Elysia } from "elysia";
import type { ITokenProvider } from "../../features/auth/application/ports/tokenProvider.port";

export function createAuthGuard(tokenProvider: ITokenProvider) {
  return new Elysia({ name: "plugin/auth-guard" })
    .resolve(async ({ headers, set }) => {
      const auth = headers["authorization"];
      if (!auth?.startsWith("Bearer ")) {
        set.status = 401;
        throw new Error("Missing token");
      }

      const token = auth.slice(7);
      const payload = await tokenProvider.verify(token);

      if (!payload) {
        set.status = 401;
        throw new Error("Invalid token");
      }

      return { userId: payload.userId };
    })
    .as("scoped");
}

export type AuthGuard = ReturnType<typeof createAuthGuard>;
