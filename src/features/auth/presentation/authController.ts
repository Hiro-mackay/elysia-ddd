import { Elysia } from "elysia";
import type { createAuthModule } from "../ioc";
import { RegisterRequestSchema, LoginRequestSchema } from "./schemas/authSchemas";
import { toAuthCredentials } from "./mappers/authMappers";

type AuthModule = ReturnType<typeof createAuthModule>;

export const createAuthController = (module: AuthModule) =>
  new Elysia({ prefix: "/auth" })
    .use(module)
    .post(
      "/signup",
      ({ body, registerUser, set }) => {
        set.status = 201;
        return registerUser.execute(toAuthCredentials(body));
      },
      { body: RegisterRequestSchema },
    )
    .post(
      "/login",
      ({ body, loginUser }) =>
        loginUser.execute(toAuthCredentials(body)),
      { body: LoginRequestSchema },
    );
