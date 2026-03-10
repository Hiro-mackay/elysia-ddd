import { describe, it, expect, beforeEach } from "bun:test";
import { GetPost } from "./GetPost";
import { FakePostRepository } from "../../testing/fakes";
import { Post } from "../../domain/entities/Post";
import { Title } from "../../domain/valueObjects/Title";
import { Content } from "../../domain/valueObjects/Content";
import type { PostId } from "../../domain/types";
import type { UserId } from "../../../auth/domain/types";
import { make } from "../../../../shared/kernel/brand";

describe("GetPost", () => {
  let repository: FakePostRepository;
  let useCase: GetPost;

  beforeEach(() => {
    repository = new FakePostRepository();
    useCase = new GetPost({ postRepository: repository });
  });

  it("should return post output when post exists", async () => {
    const post = Post.create({
      id: make<PostId>("post-1"),
      authorId: make<UserId>("user-1"),
      title: Title.create("Test Title").unwrap(),
      content: Content.create("Test Content").unwrap(),
      now: new Date("2026-01-01T00:00:00Z"),
    });
    await repository.save(post);

    const result = await useCase.execute({ postId: "post-1" });

    expect(result.isOk()).toBe(true);
    const output = result.unwrap();
    expect(output.id).toBe("post-1");
    expect(output.title).toBe("Test Title");
    expect(output.content).toBe("Test Content");
  });

  it("should return not found error when post does not exist", async () => {
    const result = await useCase.execute({ postId: "nonexistent" });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("NOT_FOUND");
    }
  });
});
