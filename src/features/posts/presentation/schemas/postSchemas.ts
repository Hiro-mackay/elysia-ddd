import { t, type Static } from "elysia";

export const CreatePostRequestSchema = t.Object({
  title: t.String({ minLength: 1, maxLength: 100 }),
  content: t.String({ minLength: 1, maxLength: 10000 }),
});
export type CreatePostRequest = Static<typeof CreatePostRequestSchema>;

export const UpdatePostRequestSchema = t.Object({
  title: t.String({ minLength: 1, maxLength: 100 }),
  content: t.String({ minLength: 1, maxLength: 10000 }),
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