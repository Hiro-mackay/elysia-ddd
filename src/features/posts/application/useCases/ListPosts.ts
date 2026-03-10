import { AppError } from "../../../../shared/kernel/appError";
import type { Result } from "../../../../shared/kernel/result";
import { ok, err } from "../../../../shared/kernel/result";
import { safeAsync } from "../../../../shared/kernel/safeAsync";
import type { IPostRepository } from "../ports/postRepository.port";
import type { ListPostsInput, PostListOutput } from "../dto/postDto";
import { toPostOutput } from "./toPostOutput";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function decodeCursor(
  cursor: string,
): { createdAt: Date; id: string } | null {
  try {
    const decoded = atob(cursor);
    // ISO 8601 dates contain colons, so split on the "Z:" boundary
    const separatorIndex = decoded.indexOf("Z:");
    if (separatorIndex === -1) return null;

    const createdAt = new Date(decoded.slice(0, separatorIndex + 1));
    const id = decoded.slice(separatorIndex + 2);

    if (isNaN(createdAt.getTime()) || id.length === 0) return null;

    return { createdAt, id };
  } catch {
    return null;
  }
}

function encodeCursor(createdAt: Date, id: string): string {
  return btoa(createdAt.toISOString() + ":" + id);
}

interface Dependencies {
  readonly postRepository: IPostRepository;
}

export class ListPosts {
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) {
    this.deps = deps;
  }

  execute(
    input: ListPostsInput,
  ): Promise<Result<PostListOutput, AppError>> {
    return safeAsync(async () => {
      const limit = Math.min(input.limit ?? DEFAULT_LIMIT, MAX_LIMIT);

      if (limit < 1) {
        return err(AppError.validation("Limit must be at least 1"));
      }

      let cursor: { createdAt: Date; id: string } | undefined;

      if (input.cursor) {
        const decoded = decodeCursor(input.cursor);
        if (!decoded) {
          return err(AppError.validation("Invalid cursor format"));
        }
        cursor = decoded;
      }

      const posts = await this.deps.postRepository.findMany({
        cursor,
        limit: limit + 1,
      });

      const hasNext = posts.length > limit;
      const resultPosts = hasNext ? posts.slice(0, limit) : posts;

      let nextCursor: string | null = null;
      if (hasNext) {
        const lastPost = resultPosts[resultPosts.length - 1];
        nextCursor = encodeCursor(lastPost.createdAt, lastPost.id);
      }

      return ok({
        posts: resultPosts.map(toPostOutput),
        nextCursor,
      });
    });
  }
}
