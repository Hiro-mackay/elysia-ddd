import { t } from "elysia";

export const CreatePostRequestSchema = t.Object({
  title: t.String(),
  content: t.String(),
});

export const UpdatePostRequestSchema = t.Object({
  title: t.String(),
  content: t.String(),
});

export const PostIdParams = t.Object({
  id: t.String(),
});

export const ListPostsQuery = t.Object({
  cursor: t.Optional(t.String()),
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
});
