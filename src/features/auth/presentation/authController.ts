import { Elysia } from "elysia";
import type { createAuthModule } from "../ioc";
import { RegisterRequestSchema, LoginRequestSchema } from "./schemas/authSchemas";
import { AuthMappers } from "./mappers/authMappers";

type AuthModule = ReturnType<typeof createAuthModule>;

export const createAuthController = (module: AuthModule) =>
  new Elysia({ prefix: "/auth" })
    .use(module)
    .post(
      "/signup",
      ({ body, registerUser, set }) => {
        set.status = 201;
        return registerUser.execute(AuthMappers.toRegisterInput(body));
      },
      { body: RegisterRequestSchema },
    )
    .post(
      "/login",
      ({ body, loginUser }) =>
        loginUser.execute(AuthMappers.toLoginInput(body)),
      { body: LoginRequestSchema },
    );
