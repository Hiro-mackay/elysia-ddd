import type { ILogger } from "../application/logger.port";

export class ConsoleLogger implements ILogger {
  info(message: string, context?: Record<string, unknown>): void {
    process.stdout.write(this.format("info", message, context));
  }

  warn(message: string, context?: Record<string, unknown>): void {
    process.stdout.write(this.format("warn", message, context));
  }

  error(message: string, context?: Record<string, unknown>): void {
    process.stderr.write(this.format("error", message, context));
  }

  private format(
    level: string,
    message: string,
    context?: Record<string, unknown>,
  ): string {
    return (
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level,
        message,
        ...(context && { context }),
      }) + "\n"
    );
  }
}
