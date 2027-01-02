# Counting visits

moriel.tech and [the blog](https://github.com/mooeypoo/blog.moriel.tech) can count visits with [Plausible](https://plausible.io), without cookies. **It's off until Moriel turns it on.**

- Why we count, and how to read the numbers: [Brand journeys](brand-journeys.md)
- How to turn it on: [Setting up Plausible](plausible-setup.md)

## The switch

| In Netlify's settings for this site | What happens |
|---|---|
| `COUNT_VISITS` isn't set | Nothing is counted, and Plausible's code isn't downloaded |
| `COUNT_VISITS` is `on` | The live site counts visits. Previews and local copies never do |

It takes effect with the next deploy. To stop counting, delete the variable and deploy again. The Privacy page follows the switch by itself: it shows `content/pages/privacy-counting.md` only when counting is on.

## What's sent

One message for each page that opens, messages about how long it stayed open and how far down it was scrolled, and these events. Each event can only have the listed values.

| Event | Means | Details |
|---|---|---|
| `Portfolio Viewed` | Somebody arrived at moriel.tech. Once per arrival, not per page | |
| `Section Selected` | Chose something in the menu | `section`: talks, projects, videos, about, now |
| `Talks Visible` | A talk was on screen | `place`: home, talks |
| `Talk Opened` | Opened a talk's page, or its video | `place`: home, talks, speaking, talk, other. `way`: page, play, recording |
| `Video Started` | Pressed play on a video, and it opened on the page. In the older eras, videos open on YouTube instead | `place`: home, talks, speaking, talk, videos |
| `YouTube Link Clicked` | Followed a link to YouTube | `kind`: video, channel. `place`: menu, footer, page |
| `Invite Visible` | An invitation button was on screen | `place`: hero, band |
| `Invite Clicked` | Pressed a link to the Speaking page | `place`: menu, hero, band, text |
| `Speaking Contact Started` | Started filling in the form, for one of these | `kind`: speaking, workshop, comedy, podcast |
| `Contact Started` | Started filling in the form, for something else | |
| `Writing Link Clicked` | Followed a link to the blog | `kind`: article, index. `place`: menu, footer, page |
| `Timeline Used` | Moved the time slider. Once per page | |

Playing a talk sends both `Video Started` and `Talk Opened`, and so does following a link to a talk's recording, with `YouTube Link Clicked`. We don't know if anybody watched, or for how long: see [Videos](brand-journeys.md#videos).

"On screen" means at least half of it, for one full second, in a tab that's in front. It's a chance to see something, not proof that somebody read it. The invitation in the menu is always visible, so only its clicks are counted.

## What's never sent

- Anything after `?` or `#` in an address, and campaign tags like `utm_source`.
- What people type, including in the form.
- The page that a visitor came from. We only send the site, and only when it's in the list in `analytics/events.ts`. Visits from other sites show as "Direct".
- Visits to the Privacy page, drafts, and addresses that don't exist.

Plausible itself also works out the approximate location, browser and device from each message. See [its data policy](https://plausible.io/data-policy).

## How it works

| File | What it does |
|---|---|
| `analytics/events.ts` | The list of events, allowed values and known sites. Anything that isn't listed is dropped |
| `analytics/index.ts` | Notices clicks and what's on screen, by where links lead. Pages and eras don't know about it, and it works the same in all of them |
| `analytics/seen.ts` | The "one full second" rule |
| `analytics/public-paths.ts` | Lists the pages that may be counted, when the site is built |
| `plugins/analytics.client.ts` | Starts it, if the build and the address say so |

If Plausible is blocked or down, the site works the same.

**To add an event:** add it to `EVENTS`, send it from `analytics/index.ts`, describe it here and on the Privacy page, and add a goal in Plausible. Only add one if its answer would change something you do: every event counts towards the bill.

The list of known sites is also in the blog's `src/analytics/events.ts`. Keep them the same.

## Checks

`npm test` includes `tests/analytics.spec.ts` and `tests/cookies.spec.ts`. They open the built site in a browser and check that:

- nothing is sent when counting is off, on a preview, or from a page that isn't listed
- each event is sent once, with only its listed values
- a secret word placed in the address, the referrer and the form never reaches Plausible
- no page tries to read or write a cookie, even one that's deleted right away

They never reach the real Plausible. They can't see what Netlify does on the live site, so there's also [a check to do after each release](brand-journeys.md#check-the-live-sites).

## What we gave up

- **Exact sources.** Only well-known sites are named.
- **Returning visitors.** Plausible can't recognize somebody on another day, so they count as a new visitor.
- **Certainty.** Some people block Plausible. Compare numbers with each other, and don't treat them as totals.
