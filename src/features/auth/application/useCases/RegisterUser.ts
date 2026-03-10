import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import type { IIdGenerator } from "../../../../shared/application/idGenerator.port";
import type { IDateProvider } from "../../../../shared/application/dateProvider.port";
import type { ILogger } from "../../../../shared/application/logger.port";
import type { IUserRepository } from "../ports/userRepository.port";
import type { IPasswordHasher } from "../ports/passwordHasher.port";
import type { ITokenProvider } from "../../../../shared/application/tokenProvider.port";
import type { AuthCredentials, AuthOutput } from "../dto/authDto";
import type { UserId } from "../../domain/types";
import { make } from "../../../../shared/kernel/brand";
import { Email } from "../../domain/valueObjects/Email";
import { PlainPassword } from "../../domain/valueObjects/PlainPassword";
import { User } from "../../domain/entities/User";

interface Dependencies {
  readonly userRepository: IUserRepository;
  readonly passwordHasher: IPasswordHasher;
  readonly tokenProvider: ITokenProvider;
  readonly idGenerator: IIdGenerator;
  readonly dateProvider: IDateProvider;
  readonly logger: ILogger;
}

export class RegisterUser {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  execute(input: AuthCredentials): Promise<Result<AuthOutput, AppError>> {
    return safeAsync(async () => {
      const emailResult = Email.create(input.email);
      if (emailResult.isErr()) return err(emailResult.error);
      const email = emailResult.value;

      const passwordResult = PlainPassword.create(input.password);
      if (passwordResult.isErr()) return err(passwordResult.error);
      const plainPassword = passwordResult.value;

      const existingUser = await this.deps.userRepository.findByEmail(email);
      if (existingUser !== null) {
        return err(AppError.conflict("Email already registered"));
      }

      const hashedPassword = await this.deps.passwordHasher.hash(plainPassword);
      const userId = make<UserId>(this.deps.idGenerator.generate());
      const now = this.deps.dateProvider.now();

      const user = User.create({
        id: userId,
        email,
        password: hashedPassword,
        now,
      });

      await this.deps.userRepository.save(user);
      const accessToken = await this.deps.tokenProvider.sign({ userId });

      this.deps.logger.info("User registered", { userId });

      return ok({ accessToken, userId });
    });
  }
}
