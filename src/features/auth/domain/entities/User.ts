import type { UserId } from "../types";
import type { Email } from "../valueObjects/Email";
import type { HashedPassword } from "../valueObjects/HashedPassword";

interface UserProps {
  id: UserId;
  email: Email;
  password: HashedPassword;
  createdAt: Date;
}

export class User {
  readonly id: UserId;
  readonly email: Email;
  readonly password: HashedPassword;
  readonly createdAt: Date;

  private constructor(props: UserProps) {
    this.id = props.id;
    this.email = props.email;
    this.password = props.password;
    this.createdAt = new Date(props.createdAt);
  }

  static create(props: UserProps): User {
    return new User(props);
  }

  static restore(props: UserProps): User {
    return new User(props);
  }
}
