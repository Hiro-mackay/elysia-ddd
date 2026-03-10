export class HashedPassword {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(hash: string): HashedPassword {
    return new HashedPassword(hash);
  }

  static restore(hash: string): HashedPassword {
    return new HashedPassword(hash);
  }
}
