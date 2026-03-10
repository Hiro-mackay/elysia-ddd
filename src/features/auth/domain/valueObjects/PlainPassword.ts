import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { PASSWORD_RULES } from "../rules/passwordRules";

export class PlainPassword {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(value: string): Result<PlainPassword, AppError> {
    if (value.length < PASSWORD_RULES.MIN_LENGTH) {
      return err(
        AppError.validation(
          `Password must be at least ${PASSWORD_RULES.MIN_LENGTH} characters`
        )
      );
    }

    if (value.length > PASSWORD_RULES.MAX_LENGTH) {
      return err(
        AppError.validation(
          `Password must be at most ${PASSWORD_RULES.MAX_LENGTH} characters`
        )
      );
    }

    if (!PASSWORD_RULES.HAS_UPPERCASE.test(value)) {
      return err(
        AppError.validation("Password must contain at least 1 uppercase letter")
      );
    }

    if (!PASSWORD_RULES.HAS_LOWERCASE.test(value)) {
      return err(
        AppError.validation("Password must contain at least 1 lowercase letter")
      );
    }

    if (!PASSWORD_RULES.HAS_DIGIT.test(value)) {
      return err(
        AppError.validation("Password must contain at least 1 digit")
      );
    }

    return ok(new PlainPassword(value));
  }
}
