import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type { userTable } from "../../../../shared/infrastructure/persistence/schema/userTable";
import type { UserId } from "../../domain/types";
import { make } from "../../../../shared/kernel/brand";
import { User } from "../../domain/entities/User";
import { Email } from "../../domain/valueObjects/Email";
import { HashedPassword } from "../../domain/valueObjects/HashedPassword";

type UserRow = InferSelectModel<typeof userTable>;
type UserInsertRow = InferInsertModel<typeof userTable>;

export function toDomain(row: UserRow): User {
  const email = Email.restore(row.email);
  const password = HashedPassword.fromHash(row.password);

  return User.restore({
    id: make<UserId>(row.id),
    email,
    password,
    createdAt: row.createdAt,
  });
}

export function toPersistence(user: User): UserInsertRow {
  return {
    id: user.id,
    email: user.email.value,
    password: user.password.value,
    createdAt: user.createdAt,
  };
}
