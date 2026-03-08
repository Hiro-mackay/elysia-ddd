import type { PlainPassword } from "../../domain/valueObjects/PlainPassword";
import type { HashedPassword } from "../../domain/valueObjects/HashedPassword";

export interface IPasswordHasher {
  hash(password: PlainPassword): Promise<HashedPassword>;
  verify(plain: PlainPassword, hashed: HashedPassword): Promise<boolean>;
}
