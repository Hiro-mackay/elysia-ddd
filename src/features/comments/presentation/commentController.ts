import { Elysia } from "elysia";
import type { createCommentModule } from "../ioc";
import type { AuthGuard } from "../../../shared/plugin/authGuard";
import {
  AddCommentRequestSchema,
  CommentPostParams,
  CommentIdParams,
} from "./schemas/commentSchemas";
import { toAddCommentInput, toDeleteCommentInput } from "./mappers/commentMappers";

type CommentModule = ReturnType<typeof createCommentModule>;

export const createCommentController = (
  module: CommentModule,
  authGuard: AuthGuard,
) =>
  new Elysia()
    .use(module)
    .get(
      "/posts/:postId/comments",
      ({ params, listComments }) =>
        listComments.execute({ postId: params.postId }),
      { params: CommentPostParams },
    )
    .use(authGuard)
    .post(
      "/posts/:postId/comments",
      ({ params, body, userId, addComment }) =>
        addComment.execute(toAddCommentInput(body, params.postId, userId)),
      { params: CommentPostParams, body: AddCommentRequestSchema },
    )
    .delete(
      "/posts/:postId/comments/:commentId",
      ({ params, userId, deleteComment }) =>
        deleteComment.execute(toDeleteCommentInput(params.commentId, userId)),
      { params: CommentIdParams },
    );
