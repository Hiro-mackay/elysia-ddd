import { Elysia } from "elysia";
import type { createPostModule } from "../ioc";
import type { AuthGuard } from "../../../shared/plugin/authGuard";
import {
  CreatePostRequestSchema,
  UpdatePostRequestSchema,
  PostIdParams,
  ListPostsQuery,
} from "./schemas/postSchemas";
import { PostMappers } from "./mappers/postMappers";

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
        listPosts.execute(PostMappers.toListPostsInput(query)),
      { query: ListPostsQuery },
    )
    .get(
      "/:id",
      ({ params, getPost }) =>
        getPost.execute(PostMappers.toGetPostInput(params.id)),
      { params: PostIdParams },
    )
    .use(authGuard)
    .post(
      "/",
      ({ body, userId, createPost }) =>
        createPost.execute(PostMappers.toCreatePostInput(body, userId)),
      { body: CreatePostRequestSchema },
    )
    .put(
      "/:id",
      ({ params, body, userId, updatePost }) =>
        updatePost.execute(
          PostMappers.toUpdatePostInput(body, params.id, userId),
        ),
      { params: PostIdParams, body: UpdatePostRequestSchema },
    )
    .delete(
      "/:id",
      ({ params, userId, deletePost }) =>
        deletePost.execute(PostMappers.toDeletePostInput(params.id, userId)),
      { params: PostIdParams },
    );
