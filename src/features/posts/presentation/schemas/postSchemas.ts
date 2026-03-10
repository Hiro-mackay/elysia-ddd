import { t, type Static } from "elysia";
import { TITLE_MIN_LENGTH, TITLE_MAX_LENGTH } from "../../domain/valueObjects/Title";
import { CONTENT_MIN_LENGTH, CONTENT_MAX_LENGTH } from "../../domain/valueObjects/Content";

export const CreatePostRequestSchema = t.Object({
  title: t.String({ minLength: TITLE_MIN_LENGTH, maxLength: TITLE_MAX_LENGTH }),
  content: t.String({ minLength: CONTENT_MIN_LENGTH, maxLength: CONTENT_MAX_LENGTH }),
});
export type CreatePostRequest = Static<typeof CreatePostRequestSchema>;

export const UpdatePostRequestSchema = t.Object({
  title: t.String({ minLength: TITLE_MIN_LENGTH, maxLength: TITLE_MAX_LENGTH }),
  content: t.String({ minLength: CONTENT_MIN_LENGTH, maxLength: CONTENT_MAX_LENGTH }),
});
export type UpdatePostRequest = Static<typeof UpdatePostRequestSchema>;

export const PostIdParams = t.Object({
  id: t.String(),
});

export const ListPostsQuery = t.Object({
  cursor: t.Optional(t.String()),
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
});
export type ListPostsQueryParams = Static<typeof ListPostsQuery>;

export const PostResponseSchema = t.Object({
  id: t.String(),
  authorId: t.String(),
  title: t.String(),
  content: t.String(),
  createdAt: t.String(),
  updatedAt: t.String(),
});

export const PostListResponseSchema = t.Object({
  posts: t.Array(PostResponseSchema),
  nextCursor: t.Nullable(t.String()),
});