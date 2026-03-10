import type { AddCommentInput, DeleteCommentInput } from "../../application/dto/commentDto";
import type { AddCommentRequest } from "../schemas/commentSchemas";

export function toAddCommentInput(body: AddCommentRequest, postId: string, authorId: string): AddCommentInput {
  return { postId, authorId, body: body.body };
}

export function toDeleteCommentInput(commentId: string, userId: string): DeleteCommentInput {
  return { commentId, userId };
}
