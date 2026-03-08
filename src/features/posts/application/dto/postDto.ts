export interface CreatePostInput {
  authorId: string;
  title: string;
  content: string;
}

export interface UpdatePostInput {
  postId: string;
  userId: string;
  title: string;
  content: string;
}

export interface DeletePostInput {
  postId: string;
  userId: string;
}

export interface GetPostInput {
  postId: string;
}

export interface ListPostsInput {
  cursor?: string;
  limit?: number;
}

export interface PostOutput {
  id: string;
  authorId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostListOutput {
  posts: PostOutput[];
  nextCursor: string | null;
}
