import { Elysia } from "elysia";
import type { Database } from "../../shared/config/database";
import type { IDateProvider } from "../../shared/application/dateProvider.port";
import type { IIdGenerator } from "../../shared/application/idGenerator.port";
import type { AuthGuard } from "../../shared/plugin/authGuard";
import { DrizzleCommentRepository } from "./infrastructure/persistence/drizzleCommentRepository";
import { DrizzlePostExistenceChecker } from "./infrastructure/drizzlePostExistenceChecker";
import { AddComment } from "./application/useCases/AddComment";
import { ListComments } from "./application/useCases/ListComments";
import { DeleteComment } from "./application/useCases/DeleteComment";
import { commentController } from "./presentation/commentController";

interface CommentDeps {
  readonly db: Database;
  readonly dateProvider: IDateProvider;
  readonly idGenerator: IIdGenerator;
  readonly authGuard: AuthGuard;
}

export function createCommentModule(deps: CommentDeps) {
  const commentRepository = new DrizzleCommentRepository(deps.db);
  const postExistenceChecker = new DrizzlePostExistenceChecker(deps.db);

  const addComment = new AddComment({
    commentRepository,
    postExistenceChecker,
    idGenerator: deps.idGenerator,
    dateProvider: deps.dateProvider,
  });
  const listComments = new ListComments({
    commentRepository,
    postExistenceChecker,
  });
  const deleteComment = new DeleteComment({ commentRepository });

  return new Elysia({ name: "module/comments" }).use(
    commentController({
      addComment,
      listComments,
      deleteComment,
      authGuard: deps.authGuard,
    }),
  );
}
