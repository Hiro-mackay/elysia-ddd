import type { CommentId, PostId, UserId } from "../types";
import type { CommentBody } from "../valueObjects/CommentBody";

interface CreateCommentProps {
  readonly id: CommentId;
  readonly postId: PostId;
  readonly authorId: UserId;
  readonly body: CommentBody;
  readonly now: Date;
}

interface RestoreCommentProps {
  readonly id: CommentId;
  readonly postId: PostId;
  readonly authorId: UserId;
  readonly body: CommentBody;
  readonly createdAt: Date;
}

export class Comment {
  readonly id: CommentId;
  readonly postId: PostId;
  readonly authorId: UserId;
  readonly body: CommentBody;
  readonly createdAt: Date;

  private constructor(props: RestoreCommentProps) {
    this.id = props.id;
    this.postId = props.postId;
    this.authorId = props.authorId;
    this.body = props.body;
    this.createdAt = new Date(props.createdAt);
  }

  static create(props: CreateCommentProps): Comment {
    return new Comment({
      id: props.id,
      postId: props.postId,
      authorId: props.authorId,
      body: props.body,
      createdAt: props.now,
    });
  }

  static restore(props: RestoreCommentProps): Comment {
    return new Comment(props);
  }

  isOwnedBy(userId: UserId): boolean {
    return this.authorId === userId;
  }
}
