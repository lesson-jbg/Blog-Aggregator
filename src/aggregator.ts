import { fetchFeed } from "./rss";
import { getNextFeedToFetch, markFeedFetched } from "./lib/db/queries/feeds";
import { createPost } from "./lib/db/queries/posts";

export async function scrapeFeeds(): Promise<void> {
  const next = await getNextFeedToFetch();
  if (!next) {
    console.log("No feeds to fetch. Add some feeds first.");
    return;
  }

  console.log(`Fetching: ${next.name} (${next.url})`);
  await markFeedFetched(next.id);

  if (!next.url) return;

  const rss = await fetchFeed(next.url);

  let saved = 0;
  for (const item of rss.items) {
    const publishedAt = parsePublishedAt(item.pubDate);

    try {
      await createPost({
        title: item.title,
        url: item.link,
        description: item.description ?? null,
        publishedAt,
        feedId: next.id,
      });
      saved++;
    } catch (err: any) {
 
      continue;
    }
  }

  console.log(`Saved ${saved} new posts from ${next.name}`);
}
function parsePublishedAt(pubDate: string | undefined): Date | null {
  if (!pubDate) return null;

  const d = new Date(pubDate);
  if (!Number.isNaN(d.getTime())) return d;

  return null;
}