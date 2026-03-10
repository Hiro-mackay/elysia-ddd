import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type { commentTable } from "../../../../shared/infrastructure/persistence/schema/commentTable";
import type { CommentId, PostId, UserId } from "../../domain/types";
import { make } from "../../../../shared/kernel/brand";
import { Comment } from "../../domain/entities/Comment";
import { CommentBody } from "../../domain/valueObjects/CommentBody";

type CommentRow = InferSelectModel<typeof commentTable>;
type CommentInsertRow = InferInsertModel<typeof commentTable>;

export function toDomain(row: CommentRow): Comment {
  return Comment.restore({
    id: make<CommentId>(row.id),
    postId: make<PostId>(row.postId),
    authorId: make<UserId>(row.authorId),
    body: CommentBody.restore(row.body),
    createdAt: row.createdAt,
  });
}

export function toPersistence(comment: Comment): CommentInsertRow {
  return {
    id: comment.id,
    postId: comment.postId,
    authorId: comment.authorId,
    body: comment.body.value,
    createdAt: comment.createdAt,
  };
}
