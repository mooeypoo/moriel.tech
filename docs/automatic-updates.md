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

For something you want up right away, go to **Deploys → Trigger deploy** in Netlify.

## Set it up in Netlify

The hook's address is a password: anyone who has it can start builds. Don't put it in the repo.

1. In **this site's** settings, go to **Build & deploy → Build hooks** and add one. Call it `New post or video`, and choose the branch `redesign`. Copy its address.
2. In **the blog's** settings, go to **Notifications → Deploy notifications**, and add an **HTTP POST request**. The event is **Deploy succeeded**, and the URL is the address you copied.
3. To test it, redeploy the blog. A new `redesign` deploy should start in this site's deploy list.

## At launch

1. Edit the build hook so that it builds `main`.
2. In this site's **Environment variables**, add `BUILD_HOOK` with the hook's address, and mark it as secret.
3. Deploy once more. Then go to **Functions → daily-check** and choose **Run now**. Its log should say "Nothing new."

## If something is wrong

- **A feed is down:** the build uses what the site showed last time. If there's nothing from last time, the pages link to the blog and the channel. The build log says which feed failed.
- **A new item is missing:** look for a build after it came out. If there's none, trigger one, then check the hook. If there is one, look for "Couldn't read" in its log.
- **Your YouTube channel or blog address changed:** edit the top of `scripts/feeds.ts`, and the channel links in `utils/youtube.ts`.
