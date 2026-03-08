import { describe, it, expect } from "bun:test";
import { PlainPassword } from "./PlainPassword";

describe("PlainPassword", () => {
  it("should create a valid password when all criteria are met", () => {
    const result = PlainPassword.create("Password1");

    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("Password1");
  });

  it("should return validation error when password is too short", () => {
    const result = PlainPassword.create("Pass1");

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
      expect(result.error.message).toBe(
        "Password must be at least 8 characters"
      );
    }
  });

  it("should return validation error when password has no uppercase letter", () => {
    const result = PlainPassword.create("password1");

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.message).toBe(
        "Password must contain at least 1 uppercase letter"
      );
    }
  });

  it("should return validation error when password has no lowercase letter", () => {
    const result = PlainPassword.create("PASSWORD1");

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.message).toBe(
        "Password must contain at least 1 lowercase letter"
      );
    }
  });

  it("should return validation error when password has no digit", () => {
    const result = PlainPassword.create("Passwordx");

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.message).toBe(
        "Password must contain at least 1 digit"
      );
    }
  });

  it("should accept password with exactly 8 characters when all criteria met", () => {
    const result = PlainPassword.create("Abcdefg1");

    expect(result.isOk()).toBe(true);
  });
});
