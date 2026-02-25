import { readConfig, setUser } from "./config";
import { createUser, deleteAllUsers, getUserByName,getUsers } from "./lib/db/queries/users";
import { fetchFeed } from "./rss";
import { createFeed, getAllFeedsWithUsers } from "./lib/db/queries/feeds";
import { printFeed,getFeedByUrl } from "./lib/db/queries/feeds";
import { createFeedFollow } from "./lib/db/queries/feedFollows";
import { getFeedFollowsForUser } from "./lib/db/queries/feedFollows"; 
import type { User } from "./schema"; 
import { deleteFeedFollowByUserAndUrl } from "./lib/db/queries/feedFollows";
import { scrapeFeeds } from "./aggregator";
import { parseDuration, formatDuration } from "./duration";
import { getPostsForUser } from "./lib/db/queries/posts";
export type CommandHandler = (
  cmdName: string,
  ...args: string[]
) => Promise<void>;

export type CommandsRegistry = {
  [key: string]: CommandHandler;
};
export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;
export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler
): void {
  registry[cmdName] = handler;
}

export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const handler = registry[cmdName];

  if (!handler) {
    throw new Error(`Unknown command: ${cmdName}`);
  }

  await handler(cmdName, ...args);
}

export async function handlerRegister(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (!args || args.length === 0) {
    throw new Error("Username is required");
  }

  const name = args[0];

  const existingUser = await getUserByName(name);

  if (existingUser) {
    throw new Error("User already exists");
  }

  const newUser = await createUser(name);

  setUser(name);

  console.log("User created successfully:");
  console.log(newUser);
}

export async function handlerLogin(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (!args || args.length === 0) {
    throw new Error("Username is required");
  }

  const name = args[0];

  const user = await getUserByName(name);

  if (!user) {
    throw new Error("User does not exist");
  }

  setUser(name);

  console.log("User logged in successfully");
}
export async function handelRest(  cmdName: string,
  ...args: string[]):Promise<void> {
    try{
      await deleteAllUsers();
      console.log("Users table reset successfully");
    }catch(err){
 throw new Error("Failed to reset users table")
    };
    }
  
 export async function handlerListUsers(  cmdName: string,
  ...args: string[]):Promise<void> {
    const allUsers= await getUsers();
    const config= readConfig();
    const currentUser=config.currentUserName;

      for (let i = 0; i < allUsers.length; i++) {
    const user = allUsers[i];
    const isCurrent = user.name === currentUser ? " (current)" : "";
    console.log(`* ${user.name}${isCurrent}`);
  }
  
 }
export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  if (args.length < 2) {
    throw new Error("Usage: addfeed <name> <url>");
  }

  const [name, url] = args;

  const feed = await createFeed(name, url, user.id);

  const follow = await createFeedFollow(user.id, feed.id);

  console.log(`${user.name} added feed ${feed.name}`);
  console.log(`${follow.userName} is now following ${follow.feedName}`);
}
export async function handlerFeeds(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const feeds =await getAllFeedsWithUsers();
  for(const feed of feeds){
        console.log(`Name: ${feed.feedName}`);
    console.log(`URL: ${feed.feedUrl}`);
    console.log(`User: ${feed.userName}`);
    console.log("----------------------");
  }}
export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  if (args.length < 1) throw new Error("Usage: follow <url>");
  const url = args[0];

  const feed = await getFeedByUrl(url);
  if (!feed) throw new Error("Feed not found");

  const follow = await createFeedFollow(user.id, feed.id);
  if (!follow) throw new Error("Failed to follow feed");

  console.log(`${follow.userName} is now following ${follow.feedName}`);
}

export async function handlerFollowing(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  const follows = await getFeedFollowsForUser(user.id);

  for (const f of follows) {
    console.log(f.feedName);
  }
}
export type middlewareLoggedIn = (handler: UserCommandHandler) => CommandHandler;

export const middlewareLoggedIn: middlewareLoggedIn =
  (handler) =>
  async (cmdName: string, ...args: string[]) => {
    const config = readConfig();
    const userName = config.currentUserName;

    if (!userName) {
      throw new Error("No user logged in");
    }

    const user = await getUserByName(userName);
    if (!user) {
      throw new Error(`User ${userName} not found`);
    }

    await handler(cmdName, user, ...args);
  };
  export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  if (args.length < 1) {
    throw new Error("Usage: unfollow <url>");
  }

  const url = args[0];

  const deletedCount = await deleteFeedFollowByUserAndUrl(user.id, url);

  if (deletedCount === 0) {
    console.log("No follow record found");
    return;
  }

  console.log(`${user.name} unfollowed ${url}`);
}
export async function handlerAgg(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length < 1) {
    throw new Error("Usage: agg <time_between_reqs> (e.g. 10s, 1m, 1h)");
  }

  const timeBetweenRequests = parseDuration(args[0]);
  console.log(`Collecting feeds every ${formatDuration(timeBetweenRequests)}`);

  const handleError = (err: unknown) => {
    console.error("Aggregator error:", err);
  };

  scrapeFeeds().catch(handleError);

  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}
export async function handlerBrowse(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  const limit = args[0] ? Number(args[0]) : 2;
  if (Number.isNaN(limit) || limit <= 0) {
    throw new Error("Limit must be a positive number");
  }

  const posts = await getPostsForUser(user.id, limit);

  for (const p of posts) {
    const dateStr = p.publishedAt ? new Date(p.publishedAt).toISOString() : "no-date";
    console.log(`[${dateStr}] (${p.feedName}) ${p.title}`);
    console.log(`  ${p.url}`);
    console.log("");
  }
}