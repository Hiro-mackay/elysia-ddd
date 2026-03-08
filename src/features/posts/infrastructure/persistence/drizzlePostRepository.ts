import { eq, and, or, lt, desc, sql } from "drizzle-orm";
import type { Database } from "../../../../shared/config/database";
import type { Post } from "../../domain/entities/Post";
import type { PostId } from "../../domain/types";
import type {
  IPostRepository,
  PostListQuery,
} from "../../application/ports/postRepository.port";
import { postTable } from "./postTable";
import { toDomain, toPersistence } from "./postMapper";

export class DrizzlePostRepository implements IPostRepository {
  constructor(private readonly db: Database) {}

  async findById(id: PostId): Promise<Post | null> {
    const rows = await this.db
      .select()
      .from(postTable)
      .where(eq(postTable.id, id));

    if (rows.length === 0) {
      return null;
    }

    return toDomain(rows[0]);
  }

  async save(post: Post): Promise<void> {
    await this.db.insert(postTable).values(toPersistence(post));
  }

  async update(post: Post): Promise<void> {
    await this.db
      .update(postTable)
      .set({
        title: post.title.value,
        content: post.content.value,
        updatedAt: post.updatedAt,
      })
      .where(eq(postTable.id, post.id));
  }

  async delete(id: PostId): Promise<void> {
    await this.db.delete(postTable).where(eq(postTable.id, id));
  }

  async findMany(query: PostListQuery): Promise<Post[]> {
    const conditions = query.cursor
      ? or(
          lt(postTable.createdAt, query.cursor.createdAt),
          and(
            eq(postTable.createdAt, query.cursor.createdAt),
            sql`${postTable.id} < ${query.cursor.id}`,
          ),
        )
      : undefined;

    const rows = await this.db
      .select()
      .from(postTable)
      .where(conditions)
      .orderBy(desc(postTable.createdAt), desc(postTable.id))
      .limit(query.limit);

    return rows.map(toDomain);
  }

  async exists(id: PostId): Promise<boolean> {
    const rows = await this.db
      .select({ id: postTable.id })
      .from(postTable)
      .where(eq(postTable.id, id))
      .limit(1);

    return rows.length > 0;
  }
}
