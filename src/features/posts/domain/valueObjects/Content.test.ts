import { describe, it, expect } from "bun:test";
import { Content } from "./Content";

describe("Content", () => {
  it("should create valid content when input is within bounds", () => {
    const result = Content.create("Some content here");
    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("Some content here");
  });

  it("should return validation error when input is empty", () => {
    const result = Content.create("");
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
      expect(result.error.message).toBe("Content is required");
    }
  });

  it("should return validation error when input exceeds 10000 characters", () => {
    const longContent = "a".repeat(10001);
    const result = Content.create(longContent);
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
      expect(result.error.message).toContain("10000 characters or less");
    }
  });

  it("should accept content with exactly 10000 characters", () => {
    const content = "a".repeat(10000);
    const result = Content.create(content);
    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe(content);
  });

  it("should accept single character content", () => {
    const result = Content.create("X");
    expect(result.isOk()).toBe(true);
    expect(result.unwrap().value).toBe("X");
  });

  it("should return true when comparing equal content", () => {
    const a = Content.create("Hello").unwrap();
    const b = Content.create("Hello").unwrap();
    expect(a.equals(b)).toBe(true);
  });

  it("should return false when comparing different content", () => {
    const a = Content.create("Hello").unwrap();
    const b = Content.create("World").unwrap();
    expect(a.equals(b)).toBe(false);
  });
});
