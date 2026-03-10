import type { Comment } from "../../domain/entities/Comment";
import type { CommentOutput } from "../dto/commentDto";

export function toCommentOutput(comment: Comment): CommentOutput {
  return {
    id: comment.id,
    postId: comment.postId,
    authorId: comment.authorId,
    body: comment.body.value,
    createdAt: comment.createdAt.toISOString(),
  };
}
