import type {
  CreatePostInput,
  UpdatePostInput,
  DeletePostInput,
} from "../../application/dto/postDto";
import type {
  CreatePostRequest,
  UpdatePostRequest,
} from "../schemas/postSchemas";

export function toCreatePostInput(
  body: CreatePostRequest,
  authorId: string,
): CreatePostInput {
  return { authorId, title: body.title, content: body.content };
}

export function toUpdatePostInput(
  body: UpdatePostRequest,
  postId: string,
  userId: string,
): UpdatePostInput {
  return { postId, userId, title: body.title, content: body.content };
}

export function toDeletePostInput(postId: string, userId: string): DeletePostInput {
  return { postId, userId };
}
