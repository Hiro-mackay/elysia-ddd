import { describe, it, expect, beforeEach } from "bun:test";
import { CreatePost } from "./CreatePost";
import { FakePostRepository, FakeIdGenerator, FakeDateProvider } from "../../testing/fakes";

describe("CreatePost", () => {
  let repository: FakePostRepository;
  let idGenerator: FakeIdGenerator;
  let dateProvider: FakeDateProvider;
  let useCase: CreatePost;

  beforeEach(() => {
    repository = new FakePostRepository();
    idGenerator = new FakeIdGenerator();
    dateProvider = new FakeDateProvider();
    useCase = new CreatePost({ postRepository: repository, idGenerator, dateProvider });
  });

  it("should create and return a post when input is valid", async () => {
    idGenerator.setNextId("post-1");
    dateProvider.setNow(new Date("2026-01-15T10:00:00Z"));

    const result = await useCase.execute({
      authorId: "user-1",
      title: "My First Post",
      content: "Hello world content",
    });

    expect(result.isOk()).toBe(true);
    const output = result.unwrap();
    expect(output.id).toBe("post-1");
    expect(output.authorId).toBe("user-1");
    expect(output.title).toBe("My First Post");
    expect(output.content).toBe("Hello world content");
    expect(output.createdAt).toBe("2026-01-15T10:00:00.000Z");
    expect(output.updatedAt).toBe("2026-01-15T10:00:00.000Z");
  });

  it("should persist the post when creation succeeds", async () => {
    idGenerator.setNextId("post-1");

    await useCase.execute({
      authorId: "user-1",
      title: "My Post",
      content: "Content here",
    });

    const saved = repository.getAll();
    expect(saved).toHaveLength(1);
    expect(saved[0].id as string).toBe("post-1");
  });

  it("should return validation error when title is empty", async () => {
    const result = await useCase.execute({
      authorId: "user-1",
      title: "",
      content: "Some content",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("should return validation error when content is empty", async () => {
    const result = await useCase.execute({
      authorId: "user-1",
      title: "Valid Title",
      content: "",
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("should not persist when validation fails", async () => {
    await useCase.execute({
      authorId: "user-1",
      title: "",
      content: "Some content",
    });

    expect(repository.getAll()).toHaveLength(0);
  });
});
