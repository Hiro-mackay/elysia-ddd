import type { AuthCredentials } from "../../application/dto/authDto";
import type { RegisterRequest, LoginRequest } from "../schemas/authSchemas";

export function toAuthCredentials(body: RegisterRequest | LoginRequest): AuthCredentials {
  return { email: body.email, password: body.password };
}
