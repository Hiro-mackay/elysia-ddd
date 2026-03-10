import { pgTable, text, timestamp, index } from "drizzle-orm/pg-core";
import { userTable } from "../../../auth/infrastructure/persistence/userTable";

export const postTable = pgTable("posts", {
  id: text("id").primaryKey(),
  authorId: text("author_id")
    .notNull()
    .references(() => userTable.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
}, (table) => [
  index("posts_author_id_idx").on(table.authorId),
]);
