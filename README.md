# 🐊 Gator

Gator is a CLI-based RSS feed aggregator built with **Node.js**,
**TypeScript**, **PostgreSQL**, and **Drizzle ORM**.

It allows users to register, follow RSS feeds, continuously aggregate
posts, and browse the latest content directly from the terminal.

------------------------------------------------------------------------

## 🚀 Features

-   User registration & login
-   Add, follow, and unfollow RSS feeds
-   Continuous background feed aggregation
-   Store posts persistently in PostgreSQL
-   Browse latest posts from followed feeds
-   Graceful shutdown of the aggregator (Ctrl + C)

------------------------------------------------------------------------

## 🛠 Tech Stack

-   Node.js
-   TypeScript
-   PostgreSQL
-   Drizzle ORM
-   fast-xml-parser

------------------------------------------------------------------------

## 📦 Requirements

Make sure you have the following installed:

-   Node.js (v18+ recommended)
-   npm
-   PostgreSQL
-   Git

------------------------------------------------------------------------

## ⚙️ Setup

### 1️⃣ Clone the Repository

``` bash
git clone https://github.com/YOUR_GITHUB_USERNAME/gator.git
cd gator
```

### 2️⃣ Install Dependencies

``` bash
npm install
```

### 3️⃣ Create PostgreSQL Database

``` sql
CREATE DATABASE gator;
```

### 4️⃣ Create Environment File

Create a `.env` file in the project root:

    DATABASE_URL=postgres://username:password@localhost:5432/gator

Replace credentials as needed.

### 5️⃣ Run Migrations

``` bash
npx drizzle-kit generate
npx drizzle-kit push
```

### 6️⃣ Start the CLI

``` bash
npm run start
```

------------------------------------------------------------------------

## 🧑‍💻 Commands

### 👤 User Management

Register a user:

``` bash
gator register alice
```

Login:

``` bash
gator login alice
```

List users:

``` bash
gator users
```

------------------------------------------------------------------------

### 📰 Feed Management

Add a feed (auto-follows):

``` bash
gator addfeed "Hacker News" https://news.ycombinator.com/rss
```

Follow a feed:

``` bash
gator follow https://news.ycombinator.com/rss
```

Unfollow a feed:

``` bash
gator unfollow https://news.ycombinator.com/rss
```

List all feeds:

``` bash
gator feeds
```

See followed feeds:

``` bash
gator following
```

------------------------------------------------------------------------

### 🔄 Aggregator

Run background feed collector:

``` bash
gator agg 1m
```

Supported durations:

-   500ms
-   10s
-   5m
-   1h

Stop with:

    Ctrl + C

------------------------------------------------------------------------

### 📖 Browse Posts

Show latest posts (default 2):

``` bash
gator browse
```

Show more:

``` bash
gator browse 10
```

------------------------------------------------------------------------

## 📂 Project Structure

    src/
      commands/
      lib/
        db/
          schema.ts
          queries/
      rss.ts
      aggregator.ts
      index.ts

------------------------------------------------------------------------

## 🧠 How It Works

-   Feeds are stored in the database.
-   The aggregator fetches feeds based on the oldest `last_fetched_at`.
-   Posts are stored uniquely by URL.
-   Users follow feeds via a join table.
-   The browse command returns posts from followed feeds ordered by most
    recent.

------------------------------------------------------------------------

## ⚠️ Notes

-   Do not set very small aggregation intervals to avoid overloading RSS
    servers.
-   Duplicate posts are prevented using a unique URL constraint.
-   The aggregator runs continuously until manually stopped.

------------------------------------------------------------------------

## 📌 Example RSS Feeds

-   TechCrunch: https://techcrunch.com/feed/
-   Hacker News: https://news.ycombinator.com/rss
-   Boot.dev Blog: https://blog.boot.dev/index.xml

------------------------------------------------------------------------

## 📜 License

Educational project.
