import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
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
    private readonly tokenProvider: ITokenProvider
  ) {}

  async execute(input: LoginInput): Promise<Result<AuthOutput, AppError>> {
    const emailResult = Email.create(input.email);
    if (emailResult.isErr()) {
      return err(emailResult.error);
    }
    const email = emailResult.value;

    const passwordResult = PlainPassword.create(input.password);
    if (passwordResult.isErr()) {
      return err(AppError.unauthorized("Invalid email or password"));
    }
    const plainPassword = passwordResult.value;

    const user = await this.userRepository.findByEmail(email);
    if (user === null) {
      return err(AppError.unauthorized("Invalid email or password"));
    }

    const isValid = await this.passwordHasher.verify(
      plainPassword,
      user.password
    );
    if (!isValid) {
      return err(AppError.unauthorized("Invalid email or password"));
    }

    const accessToken = await this.tokenProvider.sign({ userId: user.id });

    return ok({ accessToken, userId: user.id });
  }
}
