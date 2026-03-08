import { t, type Static } from "elysia";

export const RegisterRequestSchema = t.Object({
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 8 }),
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

