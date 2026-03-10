import { describe, it, expect } from "bun:test";
import { Email } from "./Email";

describe("Email", () => {
  it("should create a valid email when format is correct", () => {
    const result = Email.create("user@example.com");

    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("user@example.com");
  });

  it("should normalize email to lowercase when uppercase chars are present", () => {
    const result = Email.create("User@Example.COM");

    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("user@example.com");
  });

  it("should trim whitespace when email has surrounding spaces", () => {
    const result = Email.create("  user@example.com  ");

    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("user@example.com");
  });

  it("should return validation error when email is empty", () => {
    const result = Email.create("");

    expect(result.isErr()).toBe(true);
    expect(() => result.unwrap()).toThrow();
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
      expect(result.error.message).toBe("Email is required");
    }
  });

  it("should return validation error when email is only whitespace", () => {
    const result = Email.create("   ");

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.message).toBe("Email is required");
    }
  });

  it("should return validation error when email has no @ symbol", () => {
    const result = Email.create("userexample.com");

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
      expect(result.error.message).toBe("Invalid email format");
    }
  });

  it("should return validation error when email has no domain", () => {
    const result = Email.create("user@");

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.message).toBe("Invalid email format");
    }
  });

  it("should return validation error when email has no TLD", () => {
    const result = Email.create("user@example");

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.message).toBe("Invalid email format");
    }
  });

  it("should return true when comparing equal emails", () => {
    const a = Email.create("user@example.com").unwrap();
    const b = Email.create("USER@example.com").unwrap();

    expect(a.equals(b)).toBe(true);
  });

  it("should return false when comparing different emails", () => {
    const a = Email.create("user@example.com").unwrap();
    const b = Email.create("other@example.com").unwrap();

    expect(a.equals(b)).toBe(false);
  });
});
