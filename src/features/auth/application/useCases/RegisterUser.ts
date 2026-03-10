import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import type { IIdGenerator } from "../../../../shared/application/idGenerator.port";
import type { IDateProvider } from "../../../../shared/application/dateProvider.port";
import type { ILogger } from "../../../../shared/application/logger.port";
import type { IUserRepository } from "../ports/userRepository.port";
import type { IPasswordHasher } from "../ports/passwordHasher.port";
import type { ITokenProvider } from "../ports/tokenProvider.port";
import type { RegisterInput, AuthOutput } from "../dto/authDto";
import type { UserId } from "../../domain/types";
import { make } from "../../../../shared/kernel/brand";
import { Email } from "../../domain/valueObjects/Email";
import { PlainPassword } from "../../domain/valueObjects/PlainPassword";
import { User } from "../../domain/entities/User";

export class RegisterUser {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenProvider: ITokenProvider,
    private readonly idGenerator: IIdGenerator,
    private readonly dateProvider: IDateProvider,
    private readonly logger: ILogger,
  ) {}

  execute(input: RegisterInput): Promise<Result<AuthOutput, AppError>> {
    return safeAsync(async () => {
      const emailResult = Email.create(input.email);
      if (emailResult.isErr()) return err(emailResult.error);
      const email = emailResult.value;

      const passwordResult = PlainPassword.create(input.password);
      if (passwordResult.isErr()) return err(passwordResult.error);
      const plainPassword = passwordResult.value;

      const existingUser = await this.userRepository.findByEmail(email);
      if (existingUser !== null) {
        return err(AppError.conflict("Email already registered"));
      }

      const hashedPassword = await this.passwordHasher.hash(plainPassword);
      const userId = make<UserId>(this.idGenerator.generate());
      const now = this.dateProvider.now();

      const user = User.create({
        id: userId,
        email,
        password: hashedPassword,
        createdAt: now,
      });

      await this.userRepository.save(user);
      const accessToken = await this.tokenProvider.sign({ userId });

      this.logger.info("User registered", { userId });

      return ok({ accessToken, userId });
    });
  }
}
