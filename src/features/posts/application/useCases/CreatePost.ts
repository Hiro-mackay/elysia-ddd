import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import { make } from "../../../../shared/kernel/brand";
import type { IIdGenerator } from "../../../../shared/application/idGenerator.port";
import type { IDateProvider } from "../../../../shared/application/dateProvider.port";
import type { IPostRepository } from "../ports/postRepository.port";
import type { CreatePostInput, PostOutput } from "../dto/postDto";
import type { PostId } from "../../domain/types";
import type { UserId } from "../../../auth/domain/types";
import { Title } from "../../domain/valueObjects/Title";
import { Content } from "../../domain/valueObjects/Content";
import { Post } from "../../domain/entities/Post";
import { toPostOutput } from "./toPostOutput";

export class CreatePost {
  constructor(
    private readonly postRepository: IPostRepository,
    private readonly idGenerator: IIdGenerator,
    private readonly dateProvider: IDateProvider,
  ) {}

  execute(
    input: CreatePostInput,
  ): Promise<Result<PostOutput, AppError>> {
    return safeAsync(async () => {
      const titleResult = Title.create(input.title);
      if (titleResult.isErr()) {
        return err(titleResult.error);
      }

      const contentResult = Content.create(input.content);
      if (contentResult.isErr()) {
        return err(contentResult.error);
      }

      const post = Post.create({
        id: make<PostId>(this.idGenerator.generate()),
        authorId: make<UserId>(input.authorId),
        title: titleResult.value,
        content: contentResult.value,
        now: this.dateProvider.now(),
      });

      await this.postRepository.save(post);

      return ok(toPostOutput(post));
    });
  }
}
