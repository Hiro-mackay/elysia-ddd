import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";

const MIN_LENGTH = 1;
const MAX_LENGTH = 10000;

export class Content {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(value: string): Result<Content, AppError> {
    if (value.length < MIN_LENGTH) {
      return err(AppError.validation("Content is required"));
    }

    if (value.length > MAX_LENGTH) {
      return err(
        AppError.validation(
          `Content must be ${MAX_LENGTH} characters or less, got ${value.length}`,
        ),
      );
    }

    return ok(new Content(value));
  }

  static restore(value: string): Content {
    return new Content(value);
  }

  equals(other: Content): boolean {
    return this.value === other.value;
  }
}
