import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import type { CommentId, PostId, UserId } from "../types";

const MIN_BODY_LENGTH = 1;
const MAX_BODY_LENGTH = 2000;

interface CommentProps {
  readonly id: CommentId;
  readonly postId: PostId;
  readonly authorId: UserId;
  readonly body: string;
  readonly createdAt: Date;
}

export class Comment {
  readonly id: CommentId;
  readonly postId: PostId;
  readonly authorId: UserId;
  readonly body: string;
  readonly createdAt: Date;

  private constructor(props: CommentProps) {
    this.id = props.id;
    this.postId = props.postId;
    this.authorId = props.authorId;
    this.body = props.body;
    this.createdAt = props.createdAt;
  }

  static create(props: CommentProps): Result<Comment, AppError> {
    const trimmed = props.body.trim();

    if (trimmed.length < MIN_BODY_LENGTH) {
      return err(AppError.validation("Comment body is required"));
    }

    if (trimmed.length > MAX_BODY_LENGTH) {
      return err(
        AppError.validation(
          `Comment body must be at most ${MAX_BODY_LENGTH} characters`,
        ),
      );
    }

    return ok(new Comment({ ...props, body: trimmed }));
  }

  static restore(props: CommentProps): Comment {
    return new Comment(props);
  }

  isOwnedBy(userId: UserId): boolean {
    return this.authorId === userId;
  }
}
