import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";

const MIN_LENGTH = 1;
const MAX_LENGTH = 100;

export class Title {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(value: string): Result<Title, AppError> {
    const trimmed = value.trim();

    if (trimmed.length < MIN_LENGTH) {
      return err(AppError.validation("Title is required"));
    }

    if (trimmed.length > MAX_LENGTH) {
      return err(
        AppError.validation(
          `Title must be ${MAX_LENGTH} characters or less, got ${trimmed.length}`,
        ),
      );
    }

    return ok(new Title(trimmed));
  }

  static restore(value: string): Title {
    return new Title(value);
  }

  equals(other: Title): boolean {
    return this.value === other.value;
  }
}
