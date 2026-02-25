import { db } from "../index"; // your db instance
import { feeds ,users } from "../../../schema";
import { eq, sql } from "drizzle-orm";

export type Feed = typeof feeds.$inferSelect;
export type User = typeof users.$inferSelect;
export async function createFeed(
  name: string,
  url: string,
  userId: string
) {
  const [feed] = await db.insert(feeds).values({name,
      url,userId}).returning();
   return feed;
}
export async function getAllFeedsWithUsers() {
    const results=await db.select({
    feedName: feeds.name,
      feedUrl: feeds.url,
      userName: users.name,
    }).from(feeds).innerJoin(users,eq(feeds.userId,users.id));
return results
}
export function printFeed(feed: Feed, user: User) {
  console.log("Feed created successfully:");
  console.log(`ID: ${feed.id}`);
  console.log(`Name: ${feed.name}`);
  console.log(`URL: ${feed.url}`);
  console.log(`User: ${user.name}`);
  console.log(`Created At: ${feed.createdAt}`);
}
export async function getFeedByUrl(url: string) {
  const rows = await db.select().from(feeds).where(eq(feeds.url, url)).limit(1);
  return rows[0] ?? null;
}
export async function markFeedFetched(feedId: string): Promise<void> {
  const now = new Date();
  await db
    .update(feeds)
    .set({
      lastFetchedAt: now,
      updatedAt: now,
    })
    .where(eq(feeds.id, feedId));
}
export async function getNextFeedToFetch() {
  const rows = await db
    .select()
    .from(feeds)
    .orderBy(sql`${feeds.lastFetchedAt} NULLS FIRST`)
    .limit(1);

  return rows[0] ?? null;
}