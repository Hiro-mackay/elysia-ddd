import type {
  CreatePostInput,
  UpdatePostInput,
  DeletePostInput,
  GetPostInput,
  ListPostsInput,
} from "../../application/dto/postDto";
import type {
  CreatePostRequest,
  UpdatePostRequest,
} from "../schemas/postSchemas";

export class PostMappers {
  static toCreatePostInput(
    body: CreatePostRequest,
    authorId: string,
  ): CreatePostInput {
    return { authorId, title: body.title, content: body.content };
  }

  static toUpdatePostInput(
    body: UpdatePostRequest,
    postId: string,
    userId: string,
  ): UpdatePostInput {
    return { postId, userId, title: body.title, content: body.content };
  }

  static toDeletePostInput(postId: string, userId: string): DeletePostInput {
    return { postId, userId };
  }

  static toGetPostInput(postId: string): GetPostInput {
    return { postId };
  }

  static toListPostsInput(query: {
    cursor?: string;
    limit?: number;
  }): ListPostsInput {
    return { cursor: query.cursor, limit: query.limit };
  }
}
