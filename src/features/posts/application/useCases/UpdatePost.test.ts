import { describe, it, expect, beforeEach } from "bun:test";
import { UpdatePost } from "./UpdatePost";
import { FakePostRepository, FakeDateProvider } from "../../testing/fakes";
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
    title: Title.create("Original Title").unwrap(),
    content: Content.create("Original Content").unwrap(),
    now: new Date("2026-01-01T00:00:00Z"),
  });
}

describe("UpdatePost", () => {
  let repository: FakePostRepository;
  let dateProvider: FakeDateProvider;
  let useCase: UpdatePost;

  beforeEach(() => {
    repository = new FakePostRepository();
    dateProvider = new FakeDateProvider();
    useCase = new UpdatePost({ postRepository: repository, dateProvider });
  });

  it("should update and return post when user is the owner", async () => {
    await repository.save(makePost());
    dateProvider.setNow(new Date("2026-06-01T00:00:00Z"));

    const result = await useCase.execute({
      postId: "post-1",
      userId: "user-1",
      title: "Updated Title",
      content: "Updated Content",
    });

    expect(result.isOk()).toBe(true);
    const output = result.unwrap();
    expect(output.title).toBe("Updated Title");
    expect(output.content).toBe("Updated Content");
    expect(output.updatedAt).toBe("2026-06-01T00:00:00.000Z");
    expect(output.createdAt).toBe("2026-01-01T00:00:00.000Z");
  });

  it("should return not found error when post does not exist", async () => {
    const result = await useCase.execute({
      postId: "nonexistent",
      userId: "user-1",
      title: "Title",
      content: "Content",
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
      title: "Updated Title",
      content: "Updated Content",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("FORBIDDEN");
    }
  });

  it("should return validation error when new title is invalid", async () => {
    await repository.save(makePost());

    const result = await useCase.execute({
      postId: "post-1",
      userId: "user-1",
      title: "",
      content: "Updated Content",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("should return validation error when new content is invalid", async () => {
    await repository.save(makePost());

    const result = await useCase.execute({
      postId: "post-1",
      userId: "user-1",
      title: "Valid Title",
      content: "",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });
});
