import { describe, it, expect, beforeEach } from "bun:test";
import { LoginUser } from "./LoginUser";
import type { IUserRepository } from "../ports/userRepository.port";
import type { IPasswordHasher } from "../ports/passwordHasher.port";
import type { ITokenProvider } from "../ports/tokenProvider.port";
import type { ILogger } from "../../../../shared/application/logger.port";
import { Email } from "../../domain/valueObjects/Email";
import { HashedPassword } from "../../domain/valueObjects/HashedPassword";
import { User } from "../../domain/entities/User";
import type { UserId } from "../../domain/types";
import { make } from "../../../../shared/kernel/brand";

function createMocks() {
  const existingUser = User.create({
    id: make<UserId>("user-123"),
    email: Email.create("user@example.com").unwrap(),
    password: HashedPassword.restore("hashed-password"),
    createdAt: new Date("2026-01-01T00:00:00Z"),
  });

  const userRepository: IUserRepository = {
    findByEmail: async () => existingUser,
    save: async () => {},
  };

  const passwordHasher: IPasswordHasher = {
    hash: async () => HashedPassword.restore("hashed"),
    verify: async () => true,
  };

  const tokenProvider: ITokenProvider = {
    sign: async () => "access-token",
    verify: async () => ({ userId: "user-123" }),
  };

  const logger: ILogger = {
    info: () => {},
    warn: () => {},
    error: () => {},
  };

  return { userRepository, passwordHasher, tokenProvider, existingUser, logger };
}

describe("LoginUser", () => {
  let mocks: ReturnType<typeof createMocks>;
  let useCase: LoginUser;

  beforeEach(() => {
    mocks = createMocks();
    useCase = new LoginUser(
      mocks.userRepository,
      mocks.passwordHasher,
      mocks.tokenProvider,
      mocks.logger,
    );
  });

  it("should return auth output when credentials are valid", async () => {
    const result = await useCase.execute({
      email: "user@example.com",
      password: "Password1",
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.accessToken).toBe("access-token");
      expect(result.value.userId).toBe("user-123");
    }
  });

  it("should return unauthorized error when email is not found", async () => {
    mocks.userRepository.findByEmail = async () => null;
    useCase = new LoginUser(
      mocks.userRepository,
      mocks.passwordHasher,
      mocks.tokenProvider,
      mocks.logger,
    );

    const result = await useCase.execute({
      email: "unknown@example.com",
      password: "Password1",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("UNAUTHORIZED");
      expect(result.error.message).toBe("Invalid email or password");
    }
  });

  it("should return unauthorized error when password is incorrect", async () => {
    mocks.passwordHasher.verify = async () => false;
    useCase = new LoginUser(
      mocks.userRepository,
      mocks.passwordHasher,
      mocks.tokenProvider,
      mocks.logger,
    );

    const result = await useCase.execute({
      email: "user@example.com",
      password: "Password1",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("UNAUTHORIZED");
      expect(result.error.message).toBe("Invalid email or password");
    }
  });

  it("should return unauthorized error when email format is invalid", async () => {
    const result = await useCase.execute({
      email: "invalid",
      password: "Password1",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("UNAUTHORIZED");
      expect(result.error.message).toBe("Invalid email or password");
    }
  });

  it("should return unauthorized error when password format is invalid", async () => {
    const result = await useCase.execute({
      email: "user@example.com",
      password: "weak",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("UNAUTHORIZED");
      expect(result.error.message).toBe("Invalid email or password");
    }
  });
});
