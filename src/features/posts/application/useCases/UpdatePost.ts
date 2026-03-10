import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import { make } from "../../../../shared/kernel/brand";
import type { IDateProvider } from "../../../../shared/application/dateProvider.port";
import type { IPostRepository } from "../ports/postRepository.port";
import type { UpdatePostInput, PostOutput } from "../dto/postDto";
import type { PostId } from "../../domain/types";
import type { UserId } from "../../../auth/domain/types";
import { Title } from "../../domain/valueObjects/Title";
import { Content } from "../../domain/valueObjects/Content";
import { toPostOutput } from "./toPostOutput";

interface Dependencies {
  readonly postRepository: IPostRepository;
  readonly dateProvider: IDateProvider;
}

export class UpdatePost {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  execute(
    input: UpdatePostInput,
  ): Promise<Result<PostOutput, AppError>> {
    return safeAsync(async () => {
      const post = await this.deps.postRepository.findById(make<PostId>(input.postId));

      if (!post) {
        return err(AppError.notFound("Post"));
      }

      if (!post.isOwnedBy(make<UserId>(input.userId))) {
        return err(AppError.forbidden("You can only update your own posts"));
      }

      const titleResult = Title.create(input.title);
      if (titleResult.isErr()) {
        return err(titleResult.error);
      }

      const contentResult = Content.create(input.content);
      if (contentResult.isErr()) {
        return err(contentResult.error);
      }

      post.update(titleResult.value, contentResult.value, this.deps.dateProvider.now());

      await this.deps.postRepository.update(post);

      return ok(toPostOutput(post));
    });
  }
}
