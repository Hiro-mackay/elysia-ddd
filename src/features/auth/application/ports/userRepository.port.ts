import type { Email } from "../../domain/valueObjects/Email";
import type { User } from "../../domain/entities/User";

export interface IUserRepository {
  findByEmail(email: Email): Promise<User | null>;
  save(user: User): Promise<void>;
}
