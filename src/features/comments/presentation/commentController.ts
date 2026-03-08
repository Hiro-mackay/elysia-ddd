import { Elysia } from "elysia";
import type { AddComment } from "../application/useCases/AddComment";
import type { ListComments } from "../application/useCases/ListComments";
import type { DeleteComment } from "../application/useCases/DeleteComment";
import type { AuthGuard } from "../../../shared/plugin/authGuard";
import {
  AddCommentRequestSchema,
  CommentPostParams,
  CommentIdParams,
} from "./schemas/commentSchemas";
import { CommentMappers } from "./mappers/commentMappers";

interface CommentControllerDeps {
  addComment: AddComment;
  listComments: ListComments;
  deleteComment: DeleteComment;
  authGuard: AuthGuard;
}

export function commentController(deps: CommentControllerDeps) {
  return new Elysia()
    .get(
      "/posts/:postId/comments",
      ({ params }) =>
        deps.listComments.execute(CommentMappers.toListCommentsInput(params.postId)),
      { params: CommentPostParams },
    )
    .use(deps.authGuard)
    .post(
      "/posts/:postId/comments",
      ({ params, body, userId }) =>
        deps.addComment.execute(CommentMappers.toAddCommentInput(body, params.postId, userId)),
      { params: CommentPostParams, body: AddCommentRequestSchema },
    )
    .delete(
      "/posts/:postId/comments/:commentId",
      ({ params, userId }) =>
        deps.deleteComment.execute(CommentMappers.toDeleteCommentInput(params.commentId, userId)),
      { params: CommentIdParams },
    );
}
