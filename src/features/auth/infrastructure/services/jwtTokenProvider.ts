import type { ITokenProvider } from "../../application/ports/tokenProvider.port";

const TOKEN_EXPIRY_SECONDS = 86400;

function base64urlEncode(data: Uint8Array): string {
  const binary = String.fromCharCode(...data);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlEncodeString(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlDecode(str: string): string {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const paddedWithEquals = padded + "=".repeat((4 - (padded.length % 4)) % 4);
  return atob(paddedWithEquals);
}

async function importKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export class JwtTokenProvider implements ITokenProvider {
  constructor(private readonly secret: string) {}

  async sign(payload: { userId: string }): Promise<string> {
    const header = base64urlEncodeString(
      JSON.stringify({ alg: "HS256", typ: "JWT" })
    );

    const now = Math.floor(Date.now() / 1000);
    const body = base64urlEncodeString(
      JSON.stringify({ ...payload, iat: now, exp: now + TOKEN_EXPIRY_SECONDS })
    );

    const signature = await this.hmacSign(`${header}.${body}`);
    return `${header}.${body}.${signature}`;
  }

  async verify(token: string): Promise<{ userId: string } | null> {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }

    const [header, body, signature] = parts;
    const expectedSignature = await this.hmacSign(`${header}.${body}`);

    if (signature !== expectedSignature) {
      return null;
    }

    try {
      const decoded = JSON.parse(base64urlDecode(body)) as {
        userId?: string;
        exp?: number;
      };

      if (typeof decoded.exp === "number" && decoded.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }

      if (typeof decoded.userId !== "string") {
        return null;
      }

      return { userId: decoded.userId };
    } catch {
      return null;
    }
  }

  private async hmacSign(data: string): Promise<string> {
    const key = await importKey(this.secret);
    const encoder = new TextEncoder();
    const signatureBuffer = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(data)
    );
    return base64urlEncode(new Uint8Array(signatureBuffer));
  }
}
