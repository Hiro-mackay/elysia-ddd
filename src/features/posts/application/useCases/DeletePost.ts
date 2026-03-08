import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { make } from "../../../../shared/kernel/brand";
import type { IPostRepository } from "../ports/postRepository.port";
import type { DeletePostInput } from "../dto/postDto";
import type { PostId } from "../../domain/types";
import type { UserId } from "../../../auth/domain/types";

export class DeletePost {
  constructor(private readonly postRepository: IPostRepository) {}

  async execute(input: DeletePostInput): Promise<Result<null, AppError>> {
    const post = await this.postRepository.findById(make<PostId>(input.postId));

    if (!post) {
      return err(AppError.notFound("Post"));
    }

    if (!post.isOwnedBy(make<UserId>(input.userId))) {
      return err(AppError.forbidden("You can only delete your own posts"));
    }

    await this.postRepository.delete(post.id);

    return ok(null);
  }
}
