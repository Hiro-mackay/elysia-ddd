import { t } from "elysia";

export const AddCommentRequestSchema = t.Object({
  body: t.String({ minLength: 1, maxLength: 2000 }),
});

export const CommentPostParams = t.Object({
  postId: t.String(),
});

export const CommentIdParams = t.Object({
  postId: t.String(),
  commentId: t.String(),
});
