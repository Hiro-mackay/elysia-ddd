import { SignJWT, jwtVerify } from "jose";
import type { ITokenProvider } from "../../../../shared/application/tokenProvider.port";

const TOKEN_EXPIRY = "24h";

export class JwtTokenProvider implements ITokenProvider {
  private readonly secret: Uint8Array;

  constructor(secret: string) {
    this.secret = new TextEncoder().encode(secret);
  }

  async sign(payload: { userId: string }): Promise<string> {
    return new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime(TOKEN_EXPIRY)
      .sign(this.secret);
  }

  async verify(token: string): Promise<{ userId: string } | null> {
    try {
      const { payload } = await jwtVerify(token, this.secret);
      if (typeof payload.userId !== "string") {
        return null;
      }
      return { userId: payload.userId };
    } catch {
      return null;
    }
  }
}
