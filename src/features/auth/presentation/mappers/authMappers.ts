import type { RegisterInput, LoginInput } from "../../application/dto/authDto";
import type { RegisterRequest, LoginRequest } from "../schemas/authSchemas";

export class AuthMappers {
  static toRegisterInput(body: RegisterRequest): RegisterInput {
    return { email: body.email, password: body.password };
  }

  static toLoginInput(body: LoginRequest): LoginInput {
    return { email: body.email, password: body.password };
  }
}
