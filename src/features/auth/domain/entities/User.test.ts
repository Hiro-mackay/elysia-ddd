import { describe, it, expect } from "bun:test";
import { User } from "./User";
import { Email } from "../valueObjects/Email";
import { HashedPassword } from "../valueObjects/HashedPassword";
import type { UserId } from "../types";
import { make } from "../../../../shared/kernel/brand";

describe("User", () => {
  const createProps = {
    id: make<UserId>("user-123"),
    email: Email.create("user@example.com").unwrap(),
    password: HashedPassword.fromHash("hashed-password"),
    now: new Date("2026-01-01T00:00:00Z"),
  };

  const restoreProps = {
    id: make<UserId>("user-123"),
    email: Email.create("user@example.com").unwrap(),
    password: HashedPassword.fromHash("hashed-password"),
    createdAt: new Date("2026-01-01T00:00:00Z"),
  };

  it("should create a user when valid props are provided", () => {
    const user = User.create(createProps);

    expect(user.id).toBe(createProps.id);
    expect(user.email.value).toBe("user@example.com");
    expect(user.password.value).toBe("hashed-password");
    expect(user.createdAt).toEqual(new Date("2026-01-01T00:00:00Z"));
  });

  it("should restore a user when loading from persistence", () => {
    const user = User.restore(restoreProps);

    expect(user.id).toBe(restoreProps.id);
    expect(user.email.value).toBe("user@example.com");
    expect(user.password.value).toBe("hashed-password");
    expect(user.createdAt).toEqual(new Date("2026-01-01T00:00:00Z"));
  });
});
