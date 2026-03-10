import { describe, it, expect, beforeEach } from "bun:test";
import { AddComment } from "./AddComment";
import type { ICommentRepository } from "../ports/commentRepository.port";
import type { IPostExistenceChecker } from "../ports/postExistenceChecker.port";
import type { IIdGenerator } from "../../../../shared/application/idGenerator.port";
import type { IDateProvider } from "../../../../shared/application/dateProvider.port";
import type { Comment } from "../../domain/entities/Comment";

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

  const idGenerator: IIdGenerator = {
    generate: () => "generated-comment-id",
  };

  const dateProvider: IDateProvider = {
    now: () => new Date("2026-01-01T00:00:00Z"),
  };

  return { commentRepository, postExistenceChecker, idGenerator, dateProvider };
}

describe("AddComment", () => {
  let mocks: ReturnType<typeof createMocks>;
  let useCase: AddComment;

  beforeEach(() => {
    mocks = createMocks();
    useCase = new AddComment(mocks);
  });

  it("should return comment output when input is valid", async () => {
    const result = await useCase.execute({
      postId: "post-1",
      authorId: "user-1",
      body: "Great post!",
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.id).toBe("generated-comment-id");
      expect(result.value.postId).toBe("post-1");
      expect(result.value.authorId).toBe("user-1");
      expect(result.value.body).toBe("Great post!");
      expect(result.value.createdAt).toBe("2026-01-01T00:00:00.000Z");
    }
  });

  it("should save the comment when creation succeeds", async () => {
    let savedComment: Comment | null = null;
    mocks.commentRepository.save = async (comment) => {
      savedComment = comment;
    };
    useCase = new AddComment(mocks);

    await useCase.execute({
      postId: "post-1",
      authorId: "user-1",
      body: "Great post!",
    });

    expect(savedComment).not.toBeNull();
    expect(savedComment!.id as string).toBe("generated-comment-id");
    expect(savedComment!.body.value).toBe("Great post!");
  });

  it("should return not found error when post does not exist", async () => {
    mocks.postExistenceChecker.exists = async () => false;
    useCase = new AddComment(mocks);

    const result = await useCase.execute({
      postId: "nonexistent-post",
      authorId: "user-1",
      body: "Great post!",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("NOT_FOUND");
      expect(result.error.message).toBe("Post not found");
    }
  });

  it("should return validation error when body is empty", async () => {
    const result = await useCase.execute({
      postId: "post-1",
      authorId: "user-1",
      body: "",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("should return validation error when body exceeds 2000 characters", async () => {
    const result = await useCase.execute({
      postId: "post-1",
      authorId: "user-1",
      body: "a".repeat(2001),
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });
});
