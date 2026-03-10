import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export class Email {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(value: string): Result<Email, AppError> {
    const trimmed = value.trim().toLowerCase();

    if (trimmed.length === 0) {
      return err(AppError.validation("Email is required"));
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      return err(AppError.validation("Invalid email format"));
    }

    return ok(new Email(trimmed));
  }

  static restore(email: string): Email {
    return new Email(email.trim().toLowerCase());
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
