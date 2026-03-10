import { t, type Static } from "elysia";
import { COMMENT_BODY_MIN_LENGTH, COMMENT_BODY_MAX_LENGTH } from "../../domain/valueObjects/CommentBody";

export const AddCommentRequestSchema = t.Object({
  body: t.String({ minLength: COMMENT_BODY_MIN_LENGTH, maxLength: COMMENT_BODY_MAX_LENGTH }),
});
export type AddCommentRequest = Static<typeof AddCommentRequestSchema>;

export const CommentPostParams = t.Object({
  postId: t.String(),
});

export const CommentIdParams = t.Object({
  postId: t.String(),
  commentId: t.String(),
});

export const CommentResponseSchema = t.Object({
  id: t.String(),
  postId: t.String(),
  authorId: t.String(),
  body: t.String(),
  createdAt: t.String(),
});

export const CommentListResponseSchema = t.Array(CommentResponseSchema);