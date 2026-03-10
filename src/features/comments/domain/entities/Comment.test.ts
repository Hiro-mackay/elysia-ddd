import { describe, it, expect } from "bun:test";
import { Comment } from "./Comment";
import { CommentBody } from "../valueObjects/CommentBody";
import type { CommentId, PostId, UserId } from "../types";
import { make } from "../../../../shared/kernel/brand";

describe("Comment", () => {
  const validBody = CommentBody.restore("This is a valid comment");
  const createProps = {
    id: make<CommentId>("comment-123"),
    postId: make<PostId>("post-456"),
    authorId: make<UserId>("user-789"),
    body: validBody,
    now: new Date("2026-01-01T00:00:00Z"),
  };

  const restoreProps = {
    id: make<CommentId>("comment-123"),
    postId: make<PostId>("post-456"),
    authorId: make<UserId>("user-789"),
    body: validBody,
    createdAt: new Date("2026-01-01T00:00:00Z"),
  };

  describe("create", () => {
    it("should create a comment when valid props are provided", () => {
      const comment = Comment.create(createProps);

      expect(comment.id as string).toBe("comment-123");
      expect(comment.postId as string).toBe("post-456");
      expect(comment.authorId as string).toBe("user-789");
      expect(comment.body).toBe(validBody);
      expect(comment.createdAt).toEqual(new Date("2026-01-01T00:00:00Z"));
    });

    it("should defensively copy the createdAt date", () => {
      const date = new Date("2026-01-01T00:00:00Z");
      const comment = Comment.create({ ...createProps, now: date });

      date.setFullYear(2000);

      expect(comment.createdAt).toEqual(new Date("2026-01-01T00:00:00Z"));
    });
  });

  describe("restore", () => {
    it("should restore a comment when loading from persistence", () => {
      const comment = Comment.restore(restoreProps);

      expect(comment.id as string).toBe("comment-123");
      expect(comment.postId as string).toBe("post-456");
      expect(comment.authorId as string).toBe("user-789");
      expect(comment.body.value).toBe("This is a valid comment");
      expect(comment.createdAt).toEqual(new Date("2026-01-01T00:00:00Z"));
    });
  });

  describe("isOwnedBy", () => {
    it("should return true when userId matches authorId", () => {
      const comment = Comment.restore(restoreProps);

      expect(comment.isOwnedBy(make<UserId>("user-789"))).toBe(true);
    });

    it("should return false when userId does not match authorId", () => {
      const comment = Comment.restore(restoreProps);

      expect(comment.isOwnedBy(make<UserId>("other-user"))).toBe(false);
    });
  });
});
