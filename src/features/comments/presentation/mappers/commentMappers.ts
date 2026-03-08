import type { AddCommentInput, ListCommentsInput, DeleteCommentInput } from "../../application/dto/commentDto";
import type { AddCommentRequest } from "../schemas/commentSchemas";

export class CommentMappers {
  static toAddCommentInput(body: AddCommentRequest, postId: string, authorId: string): AddCommentInput {
    return { postId, authorId, body: body.body };
  }

  static toListCommentsInput(postId: string): ListCommentsInput {
    return { postId };
  }

  static toDeleteCommentInput(commentId: string, userId: string): DeleteCommentInput {
    return { commentId, userId };
  }
}
