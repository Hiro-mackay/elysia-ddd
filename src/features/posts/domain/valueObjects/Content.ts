import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";

export const CONTENT_MIN_LENGTH = 1;
export const CONTENT_MAX_LENGTH = 10000;

export class Content {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(value: string): Result<Content, AppError> {
    const trimmed = value.trim();
    if (trimmed.length < CONTENT_MIN_LENGTH) {
      return err(AppError.validation("Content is required"));
    }

    if (trimmed.length > CONTENT_MAX_LENGTH) {
      return err(
        AppError.validation(
          `Content must be ${CONTENT_MAX_LENGTH} characters or less, got ${trimmed.length}`,
        ),
      );
    }

    return ok(new Content(trimmed));
  }

  static restore(value: string): Content {
    return new Content(value);
  }

  equals(other: Content): boolean {
    return this.value === other.value;
  }
}
