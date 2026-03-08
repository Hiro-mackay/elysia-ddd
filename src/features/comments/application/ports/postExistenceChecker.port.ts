import type { PostId } from "../../domain/types";

export interface IPostExistenceChecker {
  exists(postId: PostId): Promise<boolean>;
}
