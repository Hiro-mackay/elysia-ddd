import { describe, it, expect, beforeEach } from "bun:test";
import { DeletePost } from "./DeletePost";
import { FakePostRepository } from "../../testing/fakes";
import { Post } from "../../domain/entities/Post";
import { Title } from "../../domain/valueObjects/Title";
import { Content } from "../../domain/valueObjects/Content";
import type { PostId } from "../../domain/types";
import type { UserId } from "../../../auth/domain/types";
import { make } from "../../../../shared/kernel/brand";

function makePost(): Post {
  return Post.create({
    id: make<PostId>("post-1"),
    authorId: make<UserId>("user-1"),
    title: Title.create("Test Title").unwrap(),
    content: Content.create("Test Content").unwrap(),
    now: new Date("2026-01-01T00:00:00Z"),
  });
}

describe("DeletePost", () => {
  let repository: FakePostRepository;
  let useCase: DeletePost;

  beforeEach(() => {
    repository = new FakePostRepository();
    useCase = new DeletePost({ postRepository: repository });
  });

  it("should delete post and return null when user is the owner", async () => {
    await repository.save(makePost());

    const result = await useCase.execute({
      postId: "post-1",
      userId: "user-1",
    });

    expect(result.isOk()).toBe(true);
    expect(result.unwrap()).toBeNull();
    expect(repository.getAll()).toHaveLength(0);
  });

  it("should return not found error when post does not exist", async () => {
    const result = await useCase.execute({
      postId: "nonexistent",
      userId: "user-1",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("NOT_FOUND");
    }
  });

  it("should return forbidden error when user is not the owner", async () => {
    await repository.save(makePost());

    const result = await useCase.execute({
      postId: "post-1",
      userId: "user-2",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("FORBIDDEN");
    }
  });

  it("should not delete post when user is not the owner", async () => {
    await repository.save(makePost());

    await useCase.execute({
      postId: "post-1",
      userId: "user-2",
    });

    expect(repository.getAll()).toHaveLength(1);
  });
});
