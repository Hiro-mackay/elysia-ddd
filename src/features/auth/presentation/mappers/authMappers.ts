import type { RegisterInput, LoginInput } from "../../application/dto/authDto";

interface RegisterRequest {
  readonly email: string;
  readonly password: string;
}

interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export class AuthMappers {
  static toRegisterInput(body: RegisterRequest): RegisterInput {
    return { email: body.email, password: body.password };
  }

  static toLoginInput(body: LoginRequest): LoginInput {
    return { email: body.email, password: body.password };
  }
}
