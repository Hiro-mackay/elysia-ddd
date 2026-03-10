import { describe, it, expect, beforeEach } from "bun:test";
import { ListPosts } from "./ListPosts";
import { FakePostRepository } from "../../testing/fakes";
import { Post } from "../../domain/entities/Post";
import { Title } from "../../domain/valueObjects/Title";
import { Content } from "../../domain/valueObjects/Content";
import type { PostId } from "../../domain/types";
import type { UserId } from "../../../auth/domain/types";
import { make } from "../../../../shared/kernel/brand";

function makePost(id: string, createdAt: Date): Post {
  return Post.create({
    id: make<PostId>(id),
    authorId: make<UserId>("user-1"),
    title: Title.create(`Title ${id}`).unwrap(),
    content: Content.create(`Content ${id}`).unwrap(),
    now: createdAt,
  });
}

describe("ListPosts", () => {
  let repository: FakePostRepository;
  let useCase: ListPosts;

  beforeEach(() => {
    repository = new FakePostRepository();
    useCase = new ListPosts({ postRepository: repository });
  });

  it("should return posts with default limit when no parameters given", async () => {
    for (let i = 0; i < 3; i++) {
      await repository.save(
        makePost(`post-${i}`, new Date(`2026-01-0${i + 1}T00:00:00Z`)),
      );
    }

    const result = await useCase.execute({});

    expect(result.isOk()).toBe(true);
    const output = result.unwrap();
    expect(output.posts).toHaveLength(3);
    expect(output.nextCursor).toBeNull();
  });

  it("should return nextCursor when there are more results", async () => {
    for (let i = 0; i < 3; i++) {
      await repository.save(
        makePost(`post-${i}`, new Date(`2026-01-0${i + 1}T00:00:00Z`)),
      );
    }

    const result = await useCase.execute({ limit: 2 });

    expect(result.isOk()).toBe(true);
    const output = result.unwrap();
    expect(output.posts).toHaveLength(2);
    expect(output.nextCursor).not.toBeNull();
  });

  it("should return correct page when cursor is provided", async () => {
    for (let i = 0; i < 5; i++) {
      await repository.save(
        makePost(`post-${i}`, new Date(`2026-01-0${i + 1}T00:00:00Z`)),
      );
    }

    // Get first page
    const firstPage = await useCase.execute({ limit: 2 });
    expect(firstPage.isOk()).toBe(true);
    const firstOutput = firstPage.unwrap();

    // Get second page using cursor
    const secondPage = await useCase.execute({
      limit: 2,
      cursor: firstOutput.nextCursor!,
    });

    expect(secondPage.isOk()).toBe(true);
    const secondOutput = secondPage.unwrap();
    expect(secondOutput.posts).toHaveLength(2);
  });

  it("should cap limit at 100 when limit exceeds maximum", async () => {
    const result = await useCase.execute({ limit: 200 });

    expect(result.isOk()).toBe(true);
  });

  it("should return validation error when limit is less than 1", async () => {
    const result = await useCase.execute({ limit: 0 });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("should return validation error when cursor format is invalid", async () => {
    const result = await useCase.execute({ cursor: "invalid-cursor" });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
      expect(result.error.message).toContain("Invalid cursor");
    }
  });

  it("should return empty list when no posts exist", async () => {
    const result = await useCase.execute({});

    expect(result.isOk()).toBe(true);
    const output = result.unwrap();
    expect(output.posts).toHaveLength(0);
    expect(output.nextCursor).toBeNull();
  });
});
