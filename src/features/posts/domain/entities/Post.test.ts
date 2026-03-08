import { describe, it, expect } from "bun:test";
import { Post } from "./Post";
import { Title } from "../valueObjects/Title";
import { Content } from "../valueObjects/Content";
import type { PostId } from "../types";
import type { UserId } from "../../../auth/domain/types";
import { make } from "../../../../shared/kernel/brand";

function makePost(overrides?: { authorId?: UserId }) {
  const now = new Date("2026-01-01T00:00:00Z");
  return Post.create({
    id: make<PostId>("post-1"),
    authorId: overrides?.authorId ?? (make<UserId>("user-1")),
    title: Title.create("Test Title").unwrap(),
    content: Content.create("Test Content").unwrap(),
    now,
  });
}

describe("Post", () => {
  describe("create", () => {
    it("should create a post with correct properties when given valid input", () => {
      const now = new Date("2026-01-01T00:00:00Z");
      const post = Post.create({
        id: make<PostId>("post-1"),
        authorId: make<UserId>("user-1"),
        title: Title.create("My Title").unwrap(),
        content: Content.create("My Content").unwrap(),
        now,
      });

      expect(post.id as string).toBe("post-1");
      expect(post.authorId as string).toBe("user-1");
      expect(post.title.value).toBe("My Title");
      expect(post.content.value).toBe("My Content");
      expect(post.createdAt).toEqual(now);
      expect(post.updatedAt).toEqual(now);
    });
  });

  describe("restore", () => {
    it("should restore a post with all properties when given persisted data", () => {
      const createdAt = new Date("2026-01-01T00:00:00Z");
      const updatedAt = new Date("2026-01-02T00:00:00Z");

      const post = Post.restore({
        id: make<PostId>("post-1"),
        authorId: make<UserId>("user-1"),
        title: Title.create("Title").unwrap(),
        content: Content.create("Content").unwrap(),
        createdAt,
        updatedAt,
      });

      expect(post.id as string).toBe("post-1");
      expect(post.createdAt).toEqual(createdAt);
      expect(post.updatedAt).toEqual(updatedAt);
    });
  });

  describe("update", () => {
    it("should update title, content, and updatedAt when called", () => {
      const post = makePost();
      const newTitle = Title.create("Updated Title").unwrap();
      const newContent = Content.create("Updated Content").unwrap();
      const newDate = new Date("2026-06-01T00:00:00Z");

      post.update(newTitle, newContent, newDate);

      expect(post.title.value).toBe("Updated Title");
      expect(post.content.value).toBe("Updated Content");
      expect(post.updatedAt).toEqual(newDate);
    });

    it("should not change createdAt when updated", () => {
      const post = makePost();
      const originalCreatedAt = post.createdAt;

      post.update(
        Title.create("New").unwrap(),
        Content.create("New").unwrap(),
        new Date("2026-06-01T00:00:00Z"),
      );

      expect(post.createdAt).toEqual(originalCreatedAt);
    });
  });

  describe("isOwnedBy", () => {
    it("should return true when userId matches authorId", () => {
      const post = makePost({ authorId: make<UserId>("user-1") });
      expect(post.isOwnedBy(make<UserId>("user-1"))).toBe(true);
    });

    it("should return false when userId does not match authorId", () => {
      const post = makePost({ authorId: make<UserId>("user-1") });
      expect(post.isOwnedBy(make<UserId>("user-2"))).toBe(false);
    });
  });
});
