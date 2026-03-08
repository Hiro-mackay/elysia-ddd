export interface AddCommentInput {
  readonly postId: string;
  readonly authorId: string;
  readonly body: string;
}

export interface ListCommentsInput {
  readonly postId: string;
}

export interface DeleteCommentInput {
  readonly commentId: string;
  readonly userId: string;
}

export interface CommentOutput {
  readonly id: string;
  readonly postId: string;
  readonly authorId: string;
  readonly body: string;
  readonly createdAt: string;
}
