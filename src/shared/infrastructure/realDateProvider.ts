import type { IDateProvider } from "../application/dateProvider.port";

export class RealDateProvider implements IDateProvider {
  now(): Date {
    return new Date();
  }
}
