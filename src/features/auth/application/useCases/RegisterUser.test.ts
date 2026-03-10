import { describe, it, expect, beforeEach } from "bun:test";
import { RegisterUser } from "./RegisterUser";
import type { IUserRepository } from "../ports/userRepository.port";
import type { IPasswordHasher } from "../ports/passwordHasher.port";
import type { ITokenProvider } from "../../../../shared/application/tokenProvider.port";
import type { IIdGenerator } from "../../../../shared/application/idGenerator.port";
import type { IDateProvider } from "../../../../shared/application/dateProvider.port";
import type { ILogger } from "../../../../shared/application/logger.port";
import { Email } from "../../domain/valueObjects/Email";
import { HashedPassword } from "../../domain/valueObjects/HashedPassword";
import { User } from "../../domain/entities/User";
import type { UserId } from "../../domain/types";
import { make } from "../../../../shared/kernel/brand";

function createMocks() {
  const userRepository: IUserRepository = {
    findByEmail: async () => null,
    save: async () => {},
  };

  const passwordHasher: IPasswordHasher = {
    hash: async () => HashedPassword.fromHash("hashed-password"),
    verify: async () => true,
  };

  const tokenProvider: ITokenProvider = {
    sign: async () => "access-token",
    verify: async () => ({ userId: "user-123" }),
  };

  const idGenerator: IIdGenerator = {
    generate: () => "generated-id",
  };

  const dateProvider: IDateProvider = {
    now: () => new Date("2026-01-01T00:00:00Z"),
  };

  const logger: ILogger = {
    info: () => {},
    warn: () => {},
    error: () => {},
  };

  return { userRepository, passwordHasher, tokenProvider, idGenerator, dateProvider, logger };
}

describe("RegisterUser", () => {
  let mocks: ReturnType<typeof createMocks>;
  let useCase: RegisterUser;

  beforeEach(() => {
    mocks = createMocks();
    useCase = new RegisterUser(mocks);
  });

  it("should register and return auth output when input is valid", async () => {
    const result = await useCase.execute({
      email: "user@example.com",
      password: "Password1",
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.accessToken).toBe("access-token");
      expect(result.value.userId).toBe("generated-id");
    }
  });

  it("should save the user when registration succeeds", async () => {
    let savedUser: User | null = null;
    mocks.userRepository.save = async (user) => {
      savedUser = user;
    };
    useCase = new RegisterUser(mocks);

    await useCase.execute({
      email: "user@example.com",
      password: "Password1",
    });

    expect(savedUser).not.toBeNull();
    expect(savedUser!.email.value).toBe("user@example.com");
    expect(String(savedUser!.id)).toBe("generated-id");
  });

  it("should return validation error when email is invalid", async () => {
    const result = await useCase.execute({
      email: "invalid",
      password: "Password1",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("should return validation error when password is too weak", async () => {
    const result = await useCase.execute({
      email: "user@example.com",
      password: "weak",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("should return conflict error when email already exists", async () => {
    const existingUser = User.create({
      id: make<UserId>("existing-id"),
      email: Email.create("user@example.com").unwrap(),
      password: HashedPassword.fromHash("hash"),
      now: new Date(),
    });
    mocks.userRepository.findByEmail = async () => existingUser;
    useCase = new RegisterUser(mocks);

    const result = await useCase.execute({
      email: "user@example.com",
      password: "Password1",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("CONFLICT");
      expect(result.error.message).toBe("Email already registered");
    }
  });
});
