import { Elysia } from "elysia";
import type { Database } from "../../shared/config/database";
import type { IDateProvider } from "../../shared/application/dateProvider.port";
import type { IIdGenerator } from "../../shared/application/idGenerator.port";
import type { AuthGuard } from "../../shared/plugin/authGuard";
import { DrizzlePostRepository } from "./infrastructure/persistence/drizzlePostRepository";
import { CreatePost } from "./application/useCases/CreatePost";
import { GetPost } from "./application/useCases/GetPost";
import { ListPosts } from "./application/useCases/ListPosts";
import { UpdatePost } from "./application/useCases/UpdatePost";
import { DeletePost } from "./application/useCases/DeletePost";
import { postController } from "./presentation/postController";

interface PostDeps {
  db: Database;
  dateProvider: IDateProvider;
  idGenerator: IIdGenerator;
  authGuard: AuthGuard;
}

export function createPostModule(deps: PostDeps) {
  const postRepository = new DrizzlePostRepository(deps.db);

  const createPost = new CreatePost(
    postRepository,
    deps.idGenerator,
    deps.dateProvider,
  );
  const getPost = new GetPost(postRepository);
  const listPosts = new ListPosts(postRepository);
  const updatePost = new UpdatePost(postRepository, deps.dateProvider);
  const deletePost = new DeletePost(postRepository);

  return new Elysia({ name: "module/posts" }).use(
    postController({
      createPost,
      getPost,
      listPosts,
      updatePost,
      deletePost,
      authGuard: deps.authGuard,
    }),
  );
}
