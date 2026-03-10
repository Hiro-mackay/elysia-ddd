import type { UserId } from "../types";
import type { Email } from "../valueObjects/Email";
import type { HashedPassword } from "../valueObjects/HashedPassword";

interface CreateUserProps {
  id: UserId;
  email: Email;
  password: HashedPassword;
  now: Date;
}

interface RestoreUserProps {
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

  private constructor(props: RestoreUserProps) {
    this.id = props.id;
    this.email = props.email;
    this.password = props.password;
    this.createdAt = new Date(props.createdAt);
  }

  static create(props: CreateUserProps): User {
    return new User({
      id: props.id,
      email: props.email,
      password: props.password,
      createdAt: props.now,
    });
  }

  static restore(props: RestoreUserProps): User {
    return new User(props);
  }
}
