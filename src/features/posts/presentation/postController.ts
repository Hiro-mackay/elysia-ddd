import { Elysia } from "elysia";
import type { CreatePost } from "../application/useCases/CreatePost";
import type { GetPost } from "../application/useCases/GetPost";
import type { ListPosts } from "../application/useCases/ListPosts";
import type { UpdatePost } from "../application/useCases/UpdatePost";
import type { DeletePost } from "../application/useCases/DeletePost";
import type { AuthGuard } from "../../../shared/plugin/authGuard";
import {
  CreatePostRequestSchema,
  UpdatePostRequestSchema,
  PostIdParams,
  ListPostsQuery,
} from "./schemas/postSchemas";
import { PostMappers } from "./mappers/postMappers";

interface PostControllerDeps {
  createPost: CreatePost;
  getPost: GetPost;
  listPosts: ListPosts;
  updatePost: UpdatePost;
  deletePost: DeletePost;
  authGuard: AuthGuard;
}

export function postController(deps: PostControllerDeps) {
  return new Elysia({ prefix: "/posts" })
    .get(
      "/",
      ({ query }) =>
        deps.listPosts.execute(PostMappers.toListPostsInput(query)),
      { query: ListPostsQuery },
    )
    .get(
      "/:id",
      ({ params }) =>
        deps.getPost.execute(PostMappers.toGetPostInput(params.id)),
      { params: PostIdParams },
    )
    .use(deps.authGuard)
    .post(
      "/",
      ({ body, userId }) =>
        deps.createPost.execute(
          PostMappers.toCreatePostInput(body, userId),
        ),
      { body: CreatePostRequestSchema },
    )
    .put(
      "/:id",
      ({ params, body, userId }) =>
        deps.updatePost.execute(
          PostMappers.toUpdatePostInput(body, params.id, userId),
        ),
      { params: PostIdParams, body: UpdatePostRequestSchema },
    )
    .delete(
      "/:id",
      ({ params, userId }) =>
        deps.deletePost.execute(
          PostMappers.toDeletePostInput(params.id, userId),
        ),
      { params: PostIdParams },
    );
}
