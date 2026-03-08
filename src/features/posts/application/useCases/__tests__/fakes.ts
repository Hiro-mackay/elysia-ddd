import type { IIdGenerator } from "../../../../../shared/application/idGenerator.port";
import type { IDateProvider } from "../../../../../shared/application/dateProvider.port";
import type {
  IPostRepository,
  PostListQuery,
} from "../../ports/postRepository.port";
import type { Post } from "../../../domain/entities/Post";
import type { PostId } from "../../../domain/types";

export class FakeIdGenerator implements IIdGenerator {
  private _nextId = "generated-id";

  setNextId(id: string): void {
    this._nextId = id;
  }

  generate(): string {
    return this._nextId;
  }
}

export class FakeDateProvider implements IDateProvider {
  private _now = new Date("2026-01-01T00:00:00Z");

  setNow(date: Date): void {
    this._now = date;
  }

  now(): Date {
    return this._now;
  }
}

export class FakePostRepository implements IPostRepository {
  private posts = new Map<string, Post>();

  async findById(id: PostId): Promise<Post | null> {
    return this.posts.get(id) ?? null;
  }

  async save(post: Post): Promise<void> {
    this.posts.set(post.id, post);
  }

  async update(post: Post): Promise<void> {
    this.posts.set(post.id, post);
  }

  async delete(id: PostId): Promise<void> {
    this.posts.delete(id);
  }

  async findMany(query: PostListQuery): Promise<Post[]> {
    const all = Array.from(this.posts.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );

    let filtered = all;
    if (query.cursor) {
      const cursorTime = query.cursor.createdAt.getTime();
      const cursorId = query.cursor.id;
      filtered = all.filter((p) => {
        const t = p.createdAt.getTime();
        return t < cursorTime || (t === cursorTime && p.id < cursorId);
      });
    }

    return filtered.slice(0, query.limit);
  }

  async exists(id: PostId): Promise<boolean> {
    return this.posts.has(id);
  }

  getAll(): Post[] {
    return Array.from(this.posts.values());
  }
}
