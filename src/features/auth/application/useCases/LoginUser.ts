import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import type { ILogger } from "../../../../shared/application/logger.port";
import type { IUserRepository } from "../ports/userRepository.port";
import type { IPasswordHasher } from "../ports/passwordHasher.port";
import type { ITokenProvider } from "../../../../shared/application/tokenProvider.port";
import type { AuthCredentials, AuthOutput } from "../dto/authDto";
import { Email } from "../../domain/valueObjects/Email";
import { PlainPassword } from "../../domain/valueObjects/PlainPassword";

interface Dependencies {
  readonly userRepository: IUserRepository;
  readonly passwordHasher: IPasswordHasher;
  readonly tokenProvider: ITokenProvider;
  readonly logger: ILogger;
}

export class LoginUser {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  execute(input: AuthCredentials): Promise<Result<AuthOutput, AppError>> {
    return safeAsync(async () => {
      const emailResult = Email.create(input.email);
      if (emailResult.isErr()) {
        return err(AppError.unauthorized("Invalid email or password"));
      }
      const email = emailResult.value;

      const passwordResult = PlainPassword.create(input.password);
      if (passwordResult.isErr()) {
        return err(AppError.unauthorized("Invalid email or password"));
      }
      const plainPassword = passwordResult.value;

      const user = await this.deps.userRepository.findByEmail(email);
      if (user === null) {
        this.deps.logger.warn("Login failed: user not found", { email: input.email });
        return err(AppError.unauthorized("Invalid email or password"));
      }

      const isValid = await this.deps.passwordHasher.verify(
        plainPassword,
        user.password,
      );
      if (!isValid) {
        this.deps.logger.warn("Login failed: invalid password", { email: input.email });
        return err(AppError.unauthorized("Invalid email or password"));
      }

      const accessToken = await this.deps.tokenProvider.sign({ userId: user.id });
      return ok({ accessToken, userId: user.id });
    });
  }
}
