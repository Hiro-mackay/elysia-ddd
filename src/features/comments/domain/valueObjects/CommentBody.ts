import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";

const MIN_LENGTH = 1;
const MAX_LENGTH = 2000;

export class CommentBody {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(value: string): Result<CommentBody, AppError> {
    const trimmed = value.trim();

    if (trimmed.length < MIN_LENGTH) {
      return err(AppError.validation("Comment body is required"));
    }

    if (trimmed.length > MAX_LENGTH) {
      return err(
        AppError.validation(
          `Comment body must be ${MAX_LENGTH} characters or less, got ${trimmed.length}`,
        ),
      );
    }

    return ok(new CommentBody(trimmed));
  }

  static restore(value: string): CommentBody {
    return new CommentBody(value);
  }

  equals(other: CommentBody): boolean {
    return this.value === other.value;
  }
}
