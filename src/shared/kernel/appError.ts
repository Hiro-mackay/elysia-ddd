export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "INTERNAL_ERROR";

export const HTTP_STATUS: Record<AppErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

export class AppError {
  constructor(
    public readonly code: AppErrorCode,
    public readonly message: string,
    public readonly details?: Record<string, unknown>,
  ) {}

  toResponse(): { error: { code: string; message: string; details?: Record<string, unknown> } } {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.details && { details: this.details }),
      },
    };
  }

  static validation(
    message: string,
    details?: Record<string, unknown>,
  ): AppError {
    return new AppError("VALIDATION_ERROR", message, details);
  }

  static notFound(resource: string): AppError {
    return new AppError("NOT_FOUND", `${resource} not found`);
  }

  static conflict(message: string): AppError {
    return new AppError("CONFLICT", message);
  }

  static unauthorized(message: string = "Unauthorized"): AppError {
    return new AppError("UNAUTHORIZED", message);
  }

  static forbidden(message: string = "Forbidden"): AppError {
    return new AppError("FORBIDDEN", message);
  }

  static internal(message: string = "Internal server error"): AppError {
    return new AppError("INTERNAL_ERROR", message);
  }
}
