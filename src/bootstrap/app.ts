import { Elysia } from "elysia";
import type { Database } from "../shared/config/database";
import type { AppConfig } from "../shared/config/env";
import type { IDateProvider } from "../shared/application/dateProvider.port";
import type { IIdGenerator } from "../shared/application/idGenerator.port";
import { resultPlugin } from "../shared/plugin/resultPlugin";
import { errorPlugin } from "../shared/plugin/errorPlugin";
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
}

export function createApp(deps: AppDeps) {
  const tokenProvider = new JwtTokenProvider(deps.config.JWT_SECRET);
  const authModule = createAuthModule({ ...deps, tokenProvider });
  const authGuard = createAuthGuard(tokenProvider);
  const postModule = createPostModule(deps);
  const commentModule = createCommentModule(deps);

  return new Elysia()
    .use(resultPlugin)
    .use(errorPlugin)
    .get("/health", () => ({ status: "ok" }))
    .use(createAuthController(authModule))
    .use(createPostController(postModule, authGuard))
    .use(createCommentController(commentModule, authGuard));
}
