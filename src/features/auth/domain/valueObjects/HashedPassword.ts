export class HashedPassword {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static fromHash(hash: string): HashedPassword {
    return new HashedPassword(hash);
  }
}
