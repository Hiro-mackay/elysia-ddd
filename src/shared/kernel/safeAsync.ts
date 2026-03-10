import { AppError } from "./appError";
import type { Result } from "./result";
import { err } from "./result";

export async function safeAsync<T>(
  fn: () => Promise<Result<T, AppError>>,
): Promise<Result<T, AppError>> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof AppError) {
      return err(error);
    }
    const message =
      error instanceof Error ? error.message : "Unexpected error";
    return err(AppError.internal(message));
  }
}
