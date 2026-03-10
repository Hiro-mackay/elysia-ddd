import { Elysia } from "elysia";
import type { createPostModule } from "../ioc";
import type { AuthGuard } from "../../../shared/plugin/authGuard";
import {
  CreatePostRequestSchema,
  UpdatePostRequestSchema,
  PostIdParams,
  ListPostsQuery,
} from "./schemas/postSchemas";
import { toCreatePostInput, toUpdatePostInput, toDeletePostInput } from "./mappers/postMappers";

type PostModule = ReturnType<typeof createPostModule>;

export const createPostController = (
  module: PostModule,
  authGuard: AuthGuard,
) =>
  new Elysia({ prefix: "/posts" })
    .use(module)
    .get(
      "/",
      ({ query, listPosts }) =>
        listPosts.execute({ cursor: query.cursor, limit: query.limit }),
      { query: ListPostsQuery },
    )
    .get(
      "/:id",
      ({ params, getPost }) =>
        getPost.execute({ postId: params.id }),
      { params: PostIdParams },
    )
    .use(authGuard)
    .post(
      "/",
      ({ body, userId, createPost }) =>
        createPost.execute(toCreatePostInput(body, userId)),
      { body: CreatePostRequestSchema },
    )
    .put(
      "/:id",
      ({ params, body, userId, updatePost }) =>
        updatePost.execute(toUpdatePostInput(body, params.id, userId)),
      { params: PostIdParams, body: UpdatePostRequestSchema },
    )
    .delete(
      "/:id",
      ({ params, userId, deletePost }) =>
        deletePost.execute(toDeletePostInput(params.id, userId)),
      { params: PostIdParams },
    );
