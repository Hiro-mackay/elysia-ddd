import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";

const MIN_LENGTH = 8;
const HAS_UPPERCASE = /[A-Z]/;
const HAS_LOWERCASE = /[a-z]/;
const HAS_DIGIT = /\d/;

export class PlainPassword {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(value: string): Result<PlainPassword, AppError> {
    if (value.length < MIN_LENGTH) {
      return err(
        AppError.validation(
          `Password must be at least ${MIN_LENGTH} characters`
        )
      );
    }

    if (!HAS_UPPERCASE.test(value)) {
      return err(
        AppError.validation("Password must contain at least 1 uppercase letter")
      );
    }

    if (!HAS_LOWERCASE.test(value)) {
      return err(
        AppError.validation("Password must contain at least 1 lowercase letter")
      );
    }

    if (!HAS_DIGIT.test(value)) {
      return err(
        AppError.validation("Password must contain at least 1 digit")
      );
    }

    return ok(new PlainPassword(value));
  }
}
