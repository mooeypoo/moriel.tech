# New posts and videos

You don't add these by hand. Every build reads the blog's feed and your YouTube channel's feed, and puts the newest items on:

- **The homepage:** three posts and three videos, and the newest item in each series.
- **The Videos page:** the 12 newest videos. Shorts are left out.

## How an item joins a series

- **Posts:** the post's series on the blog has the same name as the series' `title` in `content/site.yml`.
- **Videos:** the video is in the playlist that the series links to in `content/site.yml`.

## What starts a build

- **A new post:** the blog tells Netlify to rebuild this site.
- **A new video:** once a day, this site checks both feeds, and rebuilds only if something is new. This also catches posts that the first way missed. It works only on the live site, after launch.

For something you want up right away, open **Deploys** in the `morieltech` project on Netlify, and select **Trigger deploy**. It builds the live site, so it's only useful after launch.

## Set it up in Netlify

The hook's address is a password: anyone who has it can start builds. Don't put it in the repo.

**Part 1: make the hook, in this site's project**

1. Open the [build hooks of the `morieltech` project](https://app.netlify.com/projects/morieltech/configuration/developer-settings#build-hooks). By hand: open the project, then **Project configuration → Developer settings → Continuous deployment → Build hooks**.
2. Select **Add build hook**. Name it `New post or video`, choose the branch `redesign`, and save.
3. Copy the address it gives you. It starts with `https://api.netlify.com/build_hooks/`.

**Part 2: use the hook, in the blog's project**

1. Open the blog's project, then **Project configuration → Notifications → Deploy notifications**.
2. Select **Add notification**, then **HTTP Post Request**.
3. For the event, choose the one for a deploy that succeeded. For the URL, paste the address from part 1. Leave the JWS secret empty, and save.

**Part 3: test it**

1. In the blog's project, open **Deploys**, and select **Trigger deploy** at the top of the list.
2. When it's done, open **Deploys** in the `morieltech` project. A new deploy of `redesign` should be there.

## At launch

1. In the [build hooks](https://app.netlify.com/projects/morieltech/configuration/developer-settings#build-hooks), change the hook's branch to `main`. If you can't edit it, add a new hook for `main`, put its address in the blog's notification, and delete the old one.
2. In **Project configuration → [Environment variables](https://app.netlify.com/projects/morieltech/configuration/env)**, add `BUILD_HOOK` with the hook's address. Mark it as **Contains secret values**.
3. Open **Deploys** and select **Trigger deploy**, so the site picks up the new variable.
4. Open the project's **Functions** page, select **daily-check**, and select **Run now**. Its log should say "Nothing new."

## If something is wrong

- **A feed is down:** the build uses what the site showed last time. If there's nothing from last time, the pages link to the blog and the channel. The build log says which feed failed.
- **A new item is missing:** look for a build after it came out. If there's none, trigger one, then check the hook. If there is one, look for "Couldn't read" in its log.
- **Your YouTube channel or blog address changed:** edit the top of `scripts/feeds.ts`, and the channel links in `utils/youtube.ts`.
