import { t, type Static } from "elysia";

export const AddCommentRequestSchema = t.Object({
  body: t.String({ minLength: 1, maxLength: 2000 }),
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