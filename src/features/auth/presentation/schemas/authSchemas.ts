import { t, type Static } from "elysia";
import { PASSWORD_RULES } from "../../domain/rules/passwordRules";

export const RegisterRequestSchema = t.Object({
  email: t.String({ format: "email" }),
  password: t.String({
    minLength: PASSWORD_RULES.MIN_LENGTH,
    maxLength: PASSWORD_RULES.MAX_LENGTH,
  }),
});
export type RegisterRequest = Static<typeof RegisterRequestSchema>;

export const LoginRequestSchema = t.Object({
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 1 }),
});
export type LoginRequest = Static<typeof LoginRequestSchema>;

export const AuthResponseSchema = t.Object({
  accessToken: t.String(),
  userId: t.String(),
});
export type AuthResponse = Static<typeof AuthResponseSchema>;
