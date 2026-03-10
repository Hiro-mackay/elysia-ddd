import type { CommentId, PostId, UserId } from "../types";
import type { CommentBody } from "../valueObjects/CommentBody";

interface CommentProps {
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

  private constructor(props: CommentProps) {
    this.id = props.id;
    this.postId = props.postId;
    this.authorId = props.authorId;
    this.body = props.body;
    this.createdAt = new Date(props.createdAt);
  }

  static create(props: CommentProps): Comment {
    return new Comment(props);
  }

  static restore(props: CommentProps): Comment {
    return new Comment(props);
  }

  isOwnedBy(userId: UserId): boolean {
    return this.authorId === userId;
  }
}
