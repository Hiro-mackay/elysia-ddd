import type { Post } from "../../domain/entities/Post";
import type { PostId } from "../../domain/types";

export interface PostListQuery {
  cursor?: { createdAt: Date; id: string };
  limit: number;
}

export interface IPostRepository {
  findById(id: PostId): Promise<Post | null>;
  save(post: Post): Promise<void>;
  update(post: Post): Promise<void>;
  delete(id: PostId): Promise<void>;
  findMany(query: PostListQuery): Promise<Post[]>;
  exists(id: PostId): Promise<boolean>;
}
