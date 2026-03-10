import { eq, asc } from "drizzle-orm";
import type { Database } from "../../../../shared/config/database";
import type { Comment } from "../../domain/entities/Comment";
import type { CommentId, PostId } from "../../domain/types";
import type { ICommentRepository } from "../../application/ports/commentRepository.port";
import { commentTable } from "../../../../shared/infrastructure/persistence/schema/commentTable";
import { toDomain, toPersistence } from "./commentMapper";

export class DrizzleCommentRepository implements ICommentRepository {
  constructor(private readonly db: Database) {}

  async save(comment: Comment): Promise<void> {
    await this.db.insert(commentTable).values(toPersistence(comment));
  }

  async findById(id: CommentId): Promise<Comment | null> {
    const rows = await this.db
      .select()
      .from(commentTable)
      .where(eq(commentTable.id, id));

    if (rows.length === 0) {
      return null;
    }

    return toDomain(rows[0]);
  }

  async findByPostId(postId: PostId): Promise<Comment[]> {
    const rows = await this.db
      .select()
      .from(commentTable)
      .where(eq(commentTable.postId, postId))
      .orderBy(asc(commentTable.createdAt));

    return rows.map(toDomain);
  }

  async delete(id: CommentId): Promise<void> {
    await this.db
      .delete(commentTable)
      .where(eq(commentTable.id, id));
  }
}
