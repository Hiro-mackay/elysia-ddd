import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { userTable } from "../../../auth/infrastructure/persistence/userTable";
import { postTable } from "../../../posts/infrastructure/persistence/postTable";

export const commentTable = pgTable("comments", {
  id: text("id").primaryKey(),
  postId: text("post_id")
    .notNull()
    .references(() => postTable.id, { onDelete: "cascade" }),
  authorId: text("author_id")
    .notNull()
    .references(() => userTable.id),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});
