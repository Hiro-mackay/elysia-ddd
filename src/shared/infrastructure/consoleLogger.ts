import type { ILogger } from "../application/logger.port";

export class ConsoleLogger implements ILogger {
  info(message: string, context?: Record<string, unknown>): void {
    process.stdout.write(
      JSON.stringify({ level: "info", message, ...context }) + "\n"
    );
  }

  warn(message: string, context?: Record<string, unknown>): void {
    process.stdout.write(
      JSON.stringify({ level: "warn", message, ...context }) + "\n"
    );
  }

  error(message: string, context?: Record<string, unknown>): void {
    process.stderr.write(
      JSON.stringify({ level: "error", message, ...context }) + "\n"
    );
  }
}
