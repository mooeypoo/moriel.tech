# Milestones

The new site is built on the `redesign` branch, one pull request per milestone. The live site doesn't change until `redesign` is merged into `main`.

| | What it adds | Status |
|---|---|---|
| **M0** | Design, colors, header, era slider, footer, homepage opening, promotion setting, browser tests | Done |
| **M1** | All content as files: talks, projects, themes, speaker details. The content validator and templates | Done |
| **M2** | Projects and talks: lists, filters, and a page for each | Done |
| **M3** | The rest of the homepage, featured projects, and the promotion popup | Done |
| **M4** | Speaking, About and Now pages, speaker kit, and the full booking form | Done |
| **M5** | Each retro era in full detail, and an accessibility pass | Done |
| **M6** | Automatic posts and videos, the Videos page, and rebuilds when the blog publishes | Done |
| **M7** | Write-up drafts for every project and talk, for Moriel to edit | Done |
| **M8** | Search and sharing details, link checks, and final speed and accessibility reports | Done |
| **M9** | The future becomes a parody of AI, with its own contact page | Done |
| **M10** | A new era, 2018, plus touches to the older ones | Done |

## Before launch

- No page says "This page isn't built yet".
- Every `TODO(Moriel)` is answered or removed.
- Point the blog's build hook at `main` instead of `redesign`, and turn on the daily check. [How](../automatic-updates.md#at-launch)
- After launch, add moriel.tech to [Google Search Console](https://search.google.com/search-console) and give it `https://moriel.tech/sitemap.xml`. Optional, but it shows how people find the site.
- Keep `public/sw.js` for about a year. It removes the old site's offline cache from returning visitors' browsers.

## After launch: keeping the site fresh with less work

A brainstorm with Moriel first. Nothing here is decided. The goal: publishing a video or a post should never mean updating several sites by hand. Posts belong on the blog and videos on the channel. This site points to them and adds what they don't have.

- **How much of the blog and the channel should this site show?** It now copies titles, dates and pictures from their feeds by itself. Is that right, or is a link to the newest of each enough? Should the Videos page stay?
- **What still has to be typed by hand?** The Now page names the latest post, essay and video. The feeds could fill those in, or the page could leave them out.
- **What else could read a feed?** Projects from GitHub, talks from one list, the other sites from this one.
- **Where should each fact live?** Bios, links and project descriptions are repeated across sites. Which one is the original?

## The next version of the era slider

Decided with Moriel before launch:

- **Every era has its own "not found" page.** Below the joke, all of them say that there's no page, guess which one was meant, and lead newcomers to today's site.
- **The future is a parody of AI.** An assistant interrupts every page, and the homepage has popups that open other popups and a price list that sells nothing. Sentences that nobody needs flood the page, and the end says that people can still change this. It must be obvious that this isn't the real site, there is always a way back, and the real content is never changed or covered. Old `?era=future` links keep working.
- **2018 is added**, between 2012 and today: notification request, a pop-up for a newsletter that doesn't exist, a banner about everybody's new privacy policy, flat illustration, buzzwords, and reading times. All of it is for show, and the site still sets no cookies.
- **2012** gets share buttons that load nothing, a pointless QR code, and "This site is responsive!".
- **1992** gets back the old site's joke: pictures are tiny and take forever to load.
- **1989** says that there's no web yet, and what a BBS is. The About page has one portrait drawn with letters and symbols.
- **Jokes come on top of the content, never instead of it.** Every era has all the text and links that today has, and a test checks it. Pictures may fit their time: 1989 links to them.
- Eight stops is the most the slider should hold on a phone.

Still open, for after launch: what happens to "today" when it's old enough to be an era of its own?
