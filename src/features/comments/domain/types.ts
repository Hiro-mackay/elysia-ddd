import type { Brand } from "../../../shared/kernel/brand";

export type CommentId = Brand<string, "CommentId">;

export type { UserId } from "../../auth/domain/types";
export type { PostId } from "../../posts/domain/types";
