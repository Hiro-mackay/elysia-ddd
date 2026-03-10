import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import { make } from "../../../../shared/kernel/brand";
import type { IPostRepository } from "../ports/postRepository.port";
import type { DeletePostInput } from "../dto/postDto";
import type { PostId } from "../../domain/types";
import type { UserId } from "../../../auth/domain/types";

interface Dependencies {
  readonly postRepository: IPostRepository;
}

export class DeletePost {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  execute(input: DeletePostInput): Promise<Result<null, AppError>> {
    return safeAsync(async () => {
      const post = await this.deps.postRepository.findById(make<PostId>(input.postId));

      if (!post) {
        return err(AppError.notFound("Post"));
      }

      if (!post.isOwnedBy(make<UserId>(input.userId))) {
        return err(AppError.forbidden("You can only delete your own posts"));
      }

      await this.deps.postRepository.delete(post.id);

      return ok(null);
    });
  }
}
