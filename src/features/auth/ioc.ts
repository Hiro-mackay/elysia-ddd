import { Elysia } from "elysia";
import type { Database } from "../../shared/config/database";
import type { IDateProvider } from "../../shared/application/dateProvider.port";
import type { IIdGenerator } from "../../shared/application/idGenerator.port";
import type { ILogger } from "../../shared/application/logger.port";
import type { ITokenProvider } from "../../shared/application/tokenProvider.port";
import { DrizzleUserRepository } from "./infrastructure/persistence/drizzleUserRepository";
import { BunPasswordHasher } from "./infrastructure/services/bunPasswordHasher";
import { RegisterUser } from "./application/useCases/RegisterUser";
import { LoginUser } from "./application/useCases/LoginUser";

interface AuthDeps {
  readonly db: Database;
  readonly dateProvider: IDateProvider;
  readonly idGenerator: IIdGenerator;
  readonly tokenProvider: ITokenProvider;
  readonly logger: ILogger;
}

export function createAuthModule(deps: AuthDeps) {
  const userRepo = new DrizzleUserRepository(deps.db);
  const passwordHasher = new BunPasswordHasher();

  const registerUser = new RegisterUser({
    userRepository: userRepo,
    passwordHasher,
    tokenProvider: deps.tokenProvider,
    idGenerator: deps.idGenerator,
    dateProvider: deps.dateProvider,
    logger: deps.logger,
  });

  const loginUser = new LoginUser({
    userRepository: userRepo,
    passwordHasher,
    tokenProvider: deps.tokenProvider,
    logger: deps.logger,
  });

  return new Elysia({ name: "module/auth" })
    .decorate("registerUser", registerUser)
    .decorate("loginUser", loginUser);
}
