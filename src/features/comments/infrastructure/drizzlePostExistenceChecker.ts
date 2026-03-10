import { eq } from "drizzle-orm";
import type { Database } from "../../../shared/config/database";
import type { IPostExistenceChecker } from "../application/ports/postExistenceChecker.port";
import { postTable } from "../../../shared/infrastructure/persistence/schema/postTable";
import type { PostId } from "../domain/types";

export class DrizzlePostExistenceChecker implements IPostExistenceChecker {
  constructor(private readonly db: Database) {}

  async exists(postId: PostId): Promise<boolean> {
    const rows = await this.db
      .select({ id: postTable.id })
      .from(postTable)
      .where(eq(postTable.id, postId))
      .limit(1);

    return rows.length > 0;
  }
}
