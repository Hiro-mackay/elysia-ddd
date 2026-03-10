import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type { postTable } from "../../../../shared/infrastructure/persistence/schema/postTable";
import type { PostId } from "../../domain/types";
import type { UserId } from "../../../auth/domain/types";
import { make } from "../../../../shared/kernel/brand";
import { Post } from "../../domain/entities/Post";
import { Title } from "../../domain/valueObjects/Title";
import { Content } from "../../domain/valueObjects/Content";

type PostRow = InferSelectModel<typeof postTable>;
type PostInsertRow = InferInsertModel<typeof postTable>;

export function toDomain(row: PostRow): Post {
  return Post.restore({
    id: make<PostId>(row.id),
    authorId: make<UserId>(row.authorId),
    title: Title.restore(row.title),
    content: Content.restore(row.content),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function toPersistence(post: Post): PostInsertRow {
  return {
    id: post.id,
    authorId: post.authorId,
    title: post.title.value,
    content: post.content.value,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}
