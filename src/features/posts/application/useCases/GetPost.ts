import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import { make } from "../../../../shared/kernel/brand";
import type { IPostRepository } from "../ports/postRepository.port";
import type { GetPostInput, PostOutput } from "../dto/postDto";
import type { PostId } from "../../domain/types";
import { toPostOutput } from "./toPostOutput";

interface Dependencies {
  readonly postRepository: IPostRepository;
}

export class GetPost {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  execute(input: GetPostInput): Promise<Result<PostOutput, AppError>> {
    return safeAsync(async () => {
      const post = await this.deps.postRepository.findById(make<PostId>(input.postId));

      if (!post) {
        return err(AppError.notFound("Post"));
      }

      return ok(toPostOutput(post));
    });
  }
}
