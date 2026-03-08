import type { Post } from "../../domain/entities/Post";
import type { PostOutput } from "../dto/postDto";

export function toPostOutput(post: Post): PostOutput {
  return {
    id: post.id,
    authorId: post.authorId,
    title: post.title.value,
    content: post.content.value,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  };
}
