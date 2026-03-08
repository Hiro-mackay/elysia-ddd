declare const __brand: unique symbol;

export type Brand<T, B extends string> = T & { readonly [__brand]: B };

export function make<T extends Brand<string, string>>(value: string): T {
  return value as T;
}
