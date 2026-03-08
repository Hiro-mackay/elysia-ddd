export interface AppConfig {
  readonly DATABASE_URL: string;
  readonly JWT_SECRET: string;
  readonly PORT: number;
}

export function loadConfig(): AppConfig {
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) throw new Error("DATABASE_URL is required");

  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) throw new Error("JWT_SECRET is required");

  const PORT = Number(process.env.PORT) || 3000;

  return { DATABASE_URL, JWT_SECRET, PORT };
}
