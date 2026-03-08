import { describe, it, expect } from "bun:test";
import { Title } from "./Title";

describe("Title", () => {
  it("should create a valid title when input is within bounds", () => {
    const result = Title.create("Hello World");
    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("Hello World");
  });

  it("should trim whitespace when input has leading/trailing spaces", () => {
    const result = Title.create("  Hello World  ");
    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("Hello World");
  });

  it("should return validation error when input is empty", () => {
    const result = Title.create("");
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
      expect(result.error.message).toBe("Title is required");
    }
  });

  it("should return validation error when input is only whitespace", () => {
    const result = Title.create("   ");
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.message).toBe("Title is required");
    }
  });

  it("should return validation error when input exceeds 100 characters", () => {
    const longTitle = "a".repeat(101);
    const result = Title.create(longTitle);
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
      expect(result.error.message).toContain("100 characters or less");
    }
  });

  it("should accept title with exactly 100 characters", () => {
    const title = "a".repeat(100);
    const result = Title.create(title);
    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe(title);
  });

  it("should accept single character title", () => {
    const result = Title.create("A");
    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("A");
  });

  it("should return true when comparing equal titles", () => {
    const a = Title.create("Hello").unwrap();
    const b = Title.create("Hello").unwrap();
    expect(a.equals(b)).toBe(true);
  });

  it("should return false when comparing different titles", () => {
    const a = Title.create("Hello").unwrap();
    const b = Title.create("World").unwrap();
    expect(a.equals(b)).toBe(false);
  });
});
