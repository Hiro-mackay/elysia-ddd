import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import type { ILogger } from "../../../../shared/application/logger.port";
import type { IUserRepository } from "../ports/userRepository.port";
import type { IPasswordHasher } from "../ports/passwordHasher.port";
import type { ITokenProvider } from "../ports/tokenProvider.port";
import type { LoginInput, AuthOutput } from "../dto/authDto";
import { Email } from "../../domain/valueObjects/Email";
import { PlainPassword } from "../../domain/valueObjects/PlainPassword";

export class LoginUser {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenProvider: ITokenProvider,
    private readonly logger: ILogger,
  ) {}

  execute(input: LoginInput): Promise<Result<AuthOutput, AppError>> {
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

      const user = await this.userRepository.findByEmail(email);
      if (user === null) {
        this.logger.warn("Login failed: user not found", { email: input.email });
        return err(AppError.unauthorized("Invalid email or password"));
      }

      const isValid = await this.passwordHasher.verify(
        plainPassword,
        user.password,
      );
      if (!isValid) {
        this.logger.warn("Login failed: invalid password", { email: input.email });
        return err(AppError.unauthorized("Invalid email or password"));
      }

      const accessToken = await this.tokenProvider.sign({ userId: user.id });
      return ok({ accessToken, userId: user.id });
    });
  }
}
