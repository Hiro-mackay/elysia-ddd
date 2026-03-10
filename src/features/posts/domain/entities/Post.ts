import type { PostId } from "../types";
import type { UserId } from "../../../auth/domain/types";
import type { Title } from "../valueObjects/Title";
import type { Content } from "../valueObjects/Content";

interface CreateProps {
  id: PostId;
  authorId: UserId;
  title: Title;
  content: Content;
  now: Date;
}

interface RestoreProps {
  id: PostId;
  authorId: UserId;
  title: Title;
  content: Content;
  createdAt: Date;
  updatedAt: Date;
}

export class Post {
  readonly id: PostId;
  readonly authorId: UserId;
  private _title: Title;
  private _content: Content;
  readonly createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: RestoreProps) {
    this.id = props.id;
    this.authorId = props.authorId;
    this._title = props.title;
    this._content = props.content;
    this.createdAt = new Date(props.createdAt);
    this._updatedAt = new Date(props.updatedAt);
  }

  static create(props: CreateProps): Post {
    return new Post({
      id: props.id,
      authorId: props.authorId,
      title: props.title,
      content: props.content,
      createdAt: props.now,
      updatedAt: props.now,
    });
  }

  static restore(props: RestoreProps): Post {
    return new Post(props);
  }

  get title(): Title {
    return this._title;
  }

  get content(): Content {
    return this._content;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  update(title: Title, content: Content, now: Date): void {
    this._title = title;
    this._content = content;
    this._updatedAt = now;
  }

  isOwnedBy(userId: UserId): boolean {
    return this.authorId === userId;
  }
}
