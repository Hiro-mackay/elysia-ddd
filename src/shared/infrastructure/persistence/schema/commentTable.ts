import { pgTable, text, timestamp, index } from "drizzle-orm/pg-core";
import { userTable } from "./userTable";
import { postTable } from "./postTable";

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
}, (table) => [
  index("comments_post_id_idx").on(table.postId),
  index("comments_author_id_idx").on(table.authorId),
]);
