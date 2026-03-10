import { Elysia } from "elysia";
import type { Database } from "../../shared/config/database";
import type { IDateProvider } from "../../shared/application/dateProvider.port";
import type { IIdGenerator } from "../../shared/application/idGenerator.port";
import { DrizzlePostRepository } from "./infrastructure/persistence/drizzlePostRepository";
import { CreatePost } from "./application/useCases/CreatePost";
import { GetPost } from "./application/useCases/GetPost";
import { ListPosts } from "./application/useCases/ListPosts";
import { UpdatePost } from "./application/useCases/UpdatePost";
import { DeletePost } from "./application/useCases/DeletePost";

interface PostDeps {
  readonly db: Database;
  readonly dateProvider: IDateProvider;
  readonly idGenerator: IIdGenerator;
}

export function createPostModule(deps: PostDeps) {
  const postRepository = new DrizzlePostRepository(deps.db);

  const createPost = new CreatePost({
    postRepository,
    idGenerator: deps.idGenerator,
    dateProvider: deps.dateProvider,
  });
  const getPost = new GetPost({ postRepository });
  const listPosts = new ListPosts({ postRepository });
  const updatePost = new UpdatePost({ postRepository, dateProvider: deps.dateProvider });
  const deletePost = new DeletePost({ postRepository });

  return new Elysia({ name: "module/posts" })
    .decorate("createPost", createPost)
    .decorate("getPost", getPost)
    .decorate("listPosts", listPosts)
    .decorate("updatePost", updatePost)
    .decorate("deletePost", deletePost);
}
