import { describe, it, expect } from "bun:test";
import { Comment } from "./Comment";
import type { CommentId, PostId, UserId } from "../types";
import { make } from "../../../../shared/kernel/brand";

describe("Comment", () => {
  const validProps = {
    id: make<CommentId>("comment-123"),
    postId: make<PostId>("post-456"),
    authorId: make<UserId>("user-789"),
    body: "This is a valid comment",
    createdAt: new Date("2026-01-01T00:00:00Z"),
  };

  describe("create", () => {
    it("should create a comment when valid props are provided", () => {
      const result = Comment.create(validProps);

      expect(result.isOk()).toBe(true);
      const comment = result.unwrap();
      expect(comment.id as string).toBe("comment-123");
      expect(comment.postId as string).toBe("post-456");
      expect(comment.authorId as string).toBe("user-789");
      expect(comment.body).toBe("This is a valid comment");
      expect(comment.createdAt).toEqual(new Date("2026-01-01T00:00:00Z"));
    });

    it("should trim the body when whitespace surrounds it", () => {
      const result = Comment.create({ ...validProps, body: "  trimmed  " });

      expect(result.isOk()).toBe(true);
      expect(result.unwrap().body).toBe("trimmed");
    });

    it("should return validation error when body is empty", () => {
      const result = Comment.create({ ...validProps, body: "" });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect(result.error.code).toBe("VALIDATION_ERROR");
        expect(result.error.message).toBe("Comment body is required");
      }
    });

    it("should return validation error when body is only whitespace", () => {
      const result = Comment.create({ ...validProps, body: "   " });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect(result.error.code).toBe("VALIDATION_ERROR");
        expect(result.error.message).toBe("Comment body is required");
      }
    });

    it("should return validation error when body exceeds 2000 characters", () => {
      const longBody = "a".repeat(2001);
      const result = Comment.create({ ...validProps, body: longBody });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect(result.error.code).toBe("VALIDATION_ERROR");
        expect(result.error.message).toBe(
          "Comment body must be at most 2000 characters",
        );
      }
    });

    it("should create a comment when body is exactly 2000 characters", () => {
      const body = "a".repeat(2000);
      const result = Comment.create({ ...validProps, body });

      expect(result.isOk()).toBe(true);
      expect(result.unwrap().body).toBe(body);
    });

    it("should create a comment when body is exactly 1 character", () => {
      const result = Comment.create({ ...validProps, body: "x" });

      expect(result.isOk()).toBe(true);
      expect(result.unwrap().body).toBe("x");
    });
  });

  describe("restore", () => {
    it("should restore a comment when loading from persistence", () => {
      const comment = Comment.restore(validProps);

      expect(comment.id as string).toBe("comment-123");
      expect(comment.postId as string).toBe("post-456");
      expect(comment.authorId as string).toBe("user-789");
      expect(comment.body).toBe("This is a valid comment");
      expect(comment.createdAt).toEqual(new Date("2026-01-01T00:00:00Z"));
    });
  });

  describe("isOwnedBy", () => {
    it("should return true when userId matches authorId", () => {
      const comment = Comment.restore(validProps);

      expect(comment.isOwnedBy(make<UserId>("user-789"))).toBe(true);
    });

    it("should return false when userId does not match authorId", () => {
      const comment = Comment.restore(validProps);

      expect(comment.isOwnedBy(make<UserId>("other-user"))).toBe(false);
    });
  });
});
