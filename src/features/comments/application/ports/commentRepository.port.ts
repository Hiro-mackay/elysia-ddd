import type { Comment } from "../../domain/entities/Comment";
import type { CommentId, PostId } from "../../domain/types";

export interface ICommentRepository {
  save(comment: Comment): Promise<void>;
  findById(id: CommentId): Promise<Comment | null>;
  findByPostId(postId: PostId): Promise<Comment[]>;
  delete(id: CommentId): Promise<void>;
}
