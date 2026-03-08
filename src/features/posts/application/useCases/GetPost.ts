import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { make } from "../../../../shared/kernel/brand";
import type { IPostRepository } from "../ports/postRepository.port";
import type { GetPostInput, PostOutput } from "../dto/postDto";
import type { PostId } from "../../domain/types";
import { toPostOutput } from "./toPostOutput";

export class GetPost {
  constructor(private readonly postRepository: IPostRepository) {}

  async execute(input: GetPostInput): Promise<Result<PostOutput, AppError>> {
    const post = await this.postRepository.findById(make<PostId>(input.postId));

    if (!post) {
      return err(AppError.notFound("Post"));
    }

    return ok(toPostOutput(post));
  }
}
