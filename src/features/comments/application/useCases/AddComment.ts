import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import { make } from "../../../../shared/kernel/brand";
import type { IIdGenerator } from "../../../../shared/application/idGenerator.port";
import type { IDateProvider } from "../../../../shared/application/dateProvider.port";
import { Comment } from "../../domain/entities/Comment";
import { CommentBody } from "../../domain/valueObjects/CommentBody";
import type { CommentId, PostId, UserId } from "../../domain/types";
import type { ICommentRepository } from "../ports/commentRepository.port";
import type { IPostExistenceChecker } from "../ports/postExistenceChecker.port";
import type { AddCommentInput, CommentOutput } from "../dto/commentDto";
import { toCommentOutput } from "./toCommentOutput";

interface Dependencies {
  readonly commentRepository: ICommentRepository;
  readonly postExistenceChecker: IPostExistenceChecker;
  readonly idGenerator: IIdGenerator;
  readonly dateProvider: IDateProvider;
}

export class AddComment {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  execute(input: AddCommentInput): Promise<Result<CommentOutput, AppError>> {
    return safeAsync(async () => {
      const postId = make<PostId>(input.postId);
      const postExists = await this.deps.postExistenceChecker.exists(postId);

      if (!postExists) {
        return err(AppError.notFound("Post"));
      }

      const bodyResult = CommentBody.create(input.body);
      if (bodyResult.isErr()) {
        return err(bodyResult.error);
      }

      const comment = Comment.create({
        id: make<CommentId>(this.deps.idGenerator.generate()),
        postId,
        authorId: make<UserId>(input.authorId),
        body: bodyResult.value,
        createdAt: this.deps.dateProvider.now(),
      });

      await this.deps.commentRepository.save(comment);

      return ok(toCommentOutput(comment));
    });
  }
}
