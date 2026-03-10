import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import { make } from "../../../../shared/kernel/brand";
import type { CommentId, UserId } from "../../domain/types";
import type { ICommentRepository } from "../ports/commentRepository.port";
import type { DeleteCommentInput } from "../dto/commentDto";

interface Dependencies {
  readonly commentRepository: ICommentRepository;
}

export class DeleteComment {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  execute(input: DeleteCommentInput): Promise<Result<null, AppError>> {
    return safeAsync(async () => {
      const commentId = make<CommentId>(input.commentId);
      const userId = make<UserId>(input.userId);

      const comment = await this.deps.commentRepository.findById(commentId);

      if (!comment) {
        return err(AppError.notFound("Comment"));
      }

      if (!comment.isOwnedBy(userId)) {
        return err(AppError.forbidden("You can only delete your own comments"));
      }

      await this.deps.commentRepository.delete(commentId);

      return ok(null);
    });
  }
}
