import { Elysia } from "elysia";
import cors from "@elysiajs/cors";
import type { Database } from "../shared/config/database";
import type { AppConfig } from "../shared/config/env";
import type { IDateProvider } from "../shared/application/dateProvider.port";
import type { IIdGenerator } from "../shared/application/idGenerator.port";
import type { ILogger } from "../shared/application/logger.port";
import { createResultPlugin } from "../shared/plugin/resultPlugin";
import { createErrorPlugin } from "../shared/plugin/errorPlugin";
import { createAuthGuard } from "../shared/plugin/authGuard";
import { createAuthModule } from "../features/auth/ioc";
import { createAuthController } from "../features/auth/presentation/authController";
import { createPostModule } from "../features/posts/ioc";
import { createPostController } from "../features/posts/presentation/postController";
import { createCommentModule } from "../features/comments/ioc";
import { createCommentController } from "../features/comments/presentation/commentController";
import { JwtTokenProvider } from "../features/auth/infrastructure/services/jwtTokenProvider";

interface AppDeps {
  db: Database;
  config: AppConfig;
  dateProvider: IDateProvider;
  idGenerator: IIdGenerator;
  logger: ILogger;
}

export function createApp(deps: AppDeps) {
  const tokenProvider = new JwtTokenProvider(deps.config.JWT_SECRET);
  const authModule = createAuthModule({ ...deps, tokenProvider });
  const authGuard = createAuthGuard(tokenProvider, deps.logger);
  const postModule = createPostModule(deps);
  const commentModule = createCommentModule(deps);

  return new Elysia()
    .use(cors())
    .onAfterHandle(({ set }) => {
      set.headers["X-Content-Type-Options"] = "nosniff";
      set.headers["X-Frame-Options"] = "DENY";
      set.headers["Strict-Transport-Security"] =
        "max-age=31536000; includeSubDomains";
    })
    .use(createResultPlugin(deps.logger))
    .use(createErrorPlugin(deps.logger))
    .get("/health", () => ({ status: "ok" }))
    .use(createAuthController(authModule))
    .use(createPostController(postModule, authGuard))
    .use(createCommentController(commentModule, authGuard));
}
