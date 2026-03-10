import type { IPasswordHasher } from "../../application/ports/passwordHasher.port";
import type { PlainPassword } from "../../domain/valueObjects/PlainPassword";
import { HashedPassword } from "../../domain/valueObjects/HashedPassword";

export class BunPasswordHasher implements IPasswordHasher {
  async hash(password: PlainPassword): Promise<HashedPassword> {
    const hash = await Bun.password.hash(password.value);
    return HashedPassword.fromHash(hash);
  }

  async verify(
    plain: PlainPassword,
    hashed: HashedPassword
  ): Promise<boolean> {
    return Bun.password.verify(plain.value, hashed.value);
  }
}
