import { db } from "../index";
import { desc, eq } from "drizzle-orm";
import { feedFollows, feeds, posts, posts as postsTable } from "../../../schema";


export type CreatePostInput = {
  title: string;
  url: string;
  description?: string | null;
  publishedAt?: Date | null;
  feedId: string;
};

export async function createPost(input: CreatePostInput) {
  const [row] = await db
    .insert(posts)
    .values({
      title: input.title,
      url: input.url,
      description: input.description ?? null,
      publishedAt: input.publishedAt ?? null,
      feedId: input.feedId,
    })
    .returning();

  return row;
}

export async function getPostsForUser(userId: string, limit: number) {
  return db
    .select({
      postId: postsTable.id,
      title: postsTable.title,
      url: postsTable.url,
      description: postsTable.description,
      publishedAt: postsTable.publishedAt,
      feedName: feeds.name,
    })
    .from(postsTable)
    .innerJoin(feeds, eq(postsTable.feedId, feeds.id))
    .innerJoin(feedFollows, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.userId, userId))
    .orderBy(desc(postsTable.publishedAt), desc(postsTable.createdAt))
    .limit(limit);
}