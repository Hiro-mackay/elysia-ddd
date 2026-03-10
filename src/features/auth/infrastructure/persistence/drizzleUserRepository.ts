import { eq } from "drizzle-orm";
import type { Database } from "../../../../shared/config/database";
import type { Email } from "../../domain/valueObjects/Email";
import type { User } from "../../domain/entities/User";
import type { IUserRepository } from "../../application/ports/userRepository.port";
import { userTable } from "../../../../shared/infrastructure/persistence/schema/userTable";
import { toDomain, toPersistence } from "./userMapper";
import { AppError } from "../../../../shared/kernel/appError";

export class DrizzleUserRepository implements IUserRepository {
  constructor(private readonly db: Database) {}

  async findByEmail(email: Email): Promise<User | null> {
    const rows = await this.db
      .select()
      .from(userTable)
      .where(eq(userTable.email, email.value));

    if (rows.length === 0) {
      return null;
    }

    return toDomain(rows[0]);
  }

  async save(user: User): Promise<void> {
    try {
      await this.db.insert(userTable).values(toPersistence(user));
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes("unique")) {
        throw AppError.conflict("Email already registered");
      }
      throw error;
    }
  }
}
