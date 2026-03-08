import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { make } from "../../../../shared/kernel/brand";
import type { PostId } from "../../domain/types";
import type { ICommentRepository } from "../ports/commentRepository.port";
import type { IPostExistenceChecker } from "../ports/postExistenceChecker.port";
import type { ListCommentsInput, CommentOutput } from "../dto/commentDto";
import { toCommentOutput } from "./shared";

interface Dependencies {
  readonly commentRepository: ICommentRepository;
  readonly postExistenceChecker: IPostExistenceChecker;
}

export class ListComments {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  async execute(
    input: ListCommentsInput,
  ): Promise<Result<CommentOutput[], AppError>> {
    const postId = make<PostId>(input.postId);
    const postExists = await this.deps.postExistenceChecker.exists(postId);

    if (!postExists) {
      return err(AppError.notFound("Post"));
    }

    const comments = await this.deps.commentRepository.findByPostId(postId);

    return ok(comments.map(toCommentOutput));
  }
}
