import { describe, it, expect, beforeEach } from "bun:test";
import { DeleteComment } from "./DeleteComment";
import type { ICommentRepository } from "../ports/commentRepository.port";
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

  return { commentRepository };
}

const existingComment = Comment.restore({
  id: make<CommentId>("comment-1"),
  postId: make<PostId>("post-1"),
  authorId: make<UserId>("user-1"),
  body: CommentBody.restore("A comment"),
  createdAt: new Date("2026-01-01T00:00:00Z"),
});

describe("DeleteComment", () => {
  let mocks: ReturnType<typeof createMocks>;
  let useCase: DeleteComment;

  beforeEach(() => {
    mocks = createMocks();
    mocks.commentRepository.findById = async () => existingComment;
    useCase = new DeleteComment(mocks);
  });

  it("should delete the comment when user is the owner", async () => {
    let deleted = false;
    mocks.commentRepository.delete = async () => {
      deleted = true;
    };
    useCase = new DeleteComment(mocks);

    const result = await useCase.execute({
      commentId: "comment-1",
      userId: "user-1",
    });

    expect(result.isOk()).toBe(true);
    expect(result.unwrap()).toBeNull();
    expect(deleted).toBe(true);
  });

  it("should return not found error when comment does not exist", async () => {
    mocks.commentRepository.findById = async () => null;
    useCase = new DeleteComment(mocks);

    const result = await useCase.execute({
      commentId: "nonexistent",
      userId: "user-1",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("NOT_FOUND");
      expect(result.error.message).toBe("Comment not found");
    }
  });

  it("should return forbidden error when user is not the owner", async () => {
    const result = await useCase.execute({
      commentId: "comment-1",
      userId: "other-user",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("FORBIDDEN");
      expect(result.error.message).toBe(
        "You can only delete your own comments",
      );
    }
  });
});
