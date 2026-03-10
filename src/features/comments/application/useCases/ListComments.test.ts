import { describe, it, expect, beforeEach } from "bun:test";
import { ListComments } from "./ListComments";
import type { ICommentRepository } from "../ports/commentRepository.port";
import type { IPostExistenceChecker } from "../ports/postExistenceChecker.port";
import { Comment } from "../../domain/entities/Comment";
import { CommentBody } from "../../domain/valueObjects/CommentBody";
import type { CommentId, PostId, UserId } from "../../domain/types";
import { make } from "../../../../shared/kernel/brand";

function createMocks() {
  const commentRepository: ICommentRepository = {
    save: async () => {},
    findById: async () => null,
    findByPostId: async () => [],
    delete: async () => {},
  };

  const postExistenceChecker: IPostExistenceChecker = {
    exists: async () => true,
  };

  return { commentRepository, postExistenceChecker };
}

describe("ListComments", () => {
  let mocks: ReturnType<typeof createMocks>;
  let useCase: ListComments;

  beforeEach(() => {
    mocks = createMocks();
    useCase = new ListComments(mocks);
  });

  it("should return comment outputs when post has comments", async () => {
    const comment = Comment.restore({
      id: make<CommentId>("comment-1"),
      postId: make<PostId>("post-1"),
      authorId: make<UserId>("user-1"),
      body: CommentBody.restore("A comment"),
      createdAt: new Date("2026-01-01T00:00:00Z"),
    });
    mocks.commentRepository.findByPostId = async () => [comment];
    useCase = new ListComments(mocks);

    const result = await useCase.execute({ postId: "post-1" });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value).toHaveLength(1);
      expect(result.value[0].id).toBe("comment-1");
      expect(result.value[0].body).toBe("A comment");
      expect(result.value[0].createdAt).toBe("2026-01-01T00:00:00.000Z");
    }
  });

  it("should return empty array when post has no comments", async () => {
    const result = await useCase.execute({ postId: "post-1" });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value).toHaveLength(0);
    }
  });

  it("should return not found error when post does not exist", async () => {
    mocks.postExistenceChecker.exists = async () => false;
    useCase = new ListComments(mocks);

    const result = await useCase.execute({ postId: "nonexistent-post" });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("NOT_FOUND");
      expect(result.error.message).toBe("Post not found");
    }
  });
});
