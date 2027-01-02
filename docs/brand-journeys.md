# From a post, a game or a demo to an invitation

The question behind all the counting: **do people who find Moriel's work discover her talks, and see how to invite her to speak?**

This is the shared plan for four repos. What each one sends is in its own `docs/analytics.md`, and how to turn it on is in its `docs/plausible-setup.md`.

| Site | Repo | Plausible property |
|---|---|---|
| moriel.tech, blog.moriel.tech | [moriel.tech](https://github.com/mooeypoo/moriel.tech), [blog.moriel.tech](https://github.com/mooeypoo/blog.moriel.tech) | `moriel.tech`, shared |
| rtl.wtf, ltr.wtf | [rtl.wtf](https://github.com/mooeypoo/rtl.wtf) | `rtl.wtf`, shared, because flipping the page moves people between them |
| dddnd.app | [DDDnD](https://github.com/mooeypoo/DDDnD) | `dddnd.app` |

## How people can get from one place to another

| From | Link | Leads to | What counts as arriving |
|---|---|---|---|
| Blog, every page | Menu: About, Contact | moriel.tech home, /contact | `Portfolio Viewed` |
| Blog, some posts | Links in the text | moriel.tech | `Portfolio Viewed` |
| moriel.tech, every page | Menu and footer: Blog | The blog's home page | `Blog Index Viewed` |
| moriel.tech home, Now and project pages | Links to posts | A post | `Article Viewed` |
| moriel.tech, every page | "Invite me" in the menu, and buttons on pages | /speaking | `Speaking Destination Viewed` |
| rtl.wtf, every page | Strip on top, "Where to next", footer | moriel.tech home, /about, /talks, a project | `Brand Arrival` with source `rtl.wtf` or `ltr.wtf` |
| rtl.wtf | Contact page | moriel.tech/contact | The same |
| dddnd.app | The Dungeon Master window, and the footer of the results | moriel.tech home | `Brand Arrival` with source `dddnd.app` |

**What's missing:** the blog never mentions speaking. A reader has to go through About, Contact or a link in a post. Nothing in this work changes that, so that we can measure it first. See [Three things to try](#three-things-to-try).

Ordinary links tell moriel.tech that a visitor came from rtl.wtf or dddnd.app. We don't add tags to addresses, and never between moriel.tech and the blog: that would look like a new visit, and hide where the person really came from.

## Three views to use every month

| View | Hostname | Answers |
|---|---|---|
| Both sites | is `moriel.tech` or `blog.moriel.tech` | How many people reached either site, and what led to speaking |
| Blog | is `blog.moriel.tech` | How many people read the blog, which posts, and where they came from |
| Portfolio | is `moriel.tech` | How many people saw the talks and the invitation |

To make a view:

1. Choose the dates in the top right corner.
2. Press **Filter** → **Hostname**, and choose the host from the list. It applies right away. Press **Done**.
3. Next to the filter, press the star (**Save as segment**), and name it, for example `Blog`.
4. Next time, choose it from the **Filter** menu. To go back to everything, press Esc, or the × on the filter.

Good to know:

- **Both home pages are `/`**, so Plausible adds them together under Top Pages. To split them, open the ⋮ menu on that report, and under **Break down by** choose **URL**.
- **Older dates also count preview sites.** The blog's old script ran on its Netlify previews too (`deploy-preview-…netlify.app`). So for dates before the switch, use the Blog view, not the numbers without a filter. The new counting ignores previews.
- **To see how many people landed on each home page,** filter by Hostname and open **Entry Pages**. `/` is that site's home page. `Brand Arrival` with the same filter is everybody who came to that site, on any page.
- **Don't filter a funnel by hostname** when its steps are on both sites.

### Don't add up the two sites

Somebody who visits both counts once in each view, and once in the combined one.

| Number | Where it comes from |
|---|---|
| Visitors to either site, the blog, the portfolio | Shown by Plausible |
| People who visited both on one day | You can work it out: blog + portfolio − both sites, **for a single day** |
| People who only visited the blog that day | You can work it out: blog − the number above |
| The same over a week or a month | Not available. Plausible can't recognize a person on another day |
| Which site they visited first | Entry Pages shows where visits started. The calculation above doesn't |

## Save the blog's baseline first

Before you rename anything, pick a fixed range, like the last 3 full months. Filter by **Hostname** is `blog.moriel.tech`, to leave out preview sites. Write down visitors, pageviews, the 10 most-read posts, time on page and the top 10 sources. Also keep a copy of everything: site settings → **Imports & exports** → export. (The export has the previews in it, so its totals can be higher.) After the rename, open the same dates again, with the same filter. The numbers should be the same.

## Videos

| Question | Where to look |
|---|---|
| How many people pressed play on our sites? | `Video Started`. Its `place` says where, and `post` is the blog |
| How many went to YouTube? | `YouTube Link Clicked`. Its `kind` is a video or the channel |
| Did they watch, and for how long? | YouTube Studio → Analytics → traffic sources → **External**. Only for Moriel's own videos |

The numbers won't match YouTube's, which has its own rules for what a view is.

## Funnels

In Plausible, the goals' names start with `Site:` or `Blog:` ([the list](plausible-setup.md#4-add-the-goals)). The tables here leave that out.

A funnel counts people who did all the steps in this order on the same day. They may do other things in between. It isn't the rate for one post or one game.

| Name in Plausible | Steps | What it helps decide |
|---|---|---|
| Do readers explore the portfolio? | Article Viewed → Portfolio Viewed → Talks Visible → Invite Visible | Whether posts need a better way to the talks |
| Does the portfolio lead to reading? | Portfolio Viewed → Article Viewed → Article Engaged | Where to link to posts |
| Can visitors find the invitation? | Portfolio Viewed → Invite Visible → Invite Clicked | Few see it: move it. Many see it and few press it: change the words |
| Do talks lead to interest? | Talks Visible → Talk Opened → Invite Clicked | Whether talk pages do their job. Compare with the next one |
| Invited without opening a talk | Talks Visible → Invite Clicked | |
| Do readers discover speaking? | Article Viewed → Talks Visible → Invite Visible | Whether readers ever get that far |
| From an article to the invitation | Article Viewed → Invite Clicked | |
| Does the invitation work? | Invite Clicked → Speaking Destination Viewed → Speaking Contact Started | Whether the Speaking page or the form puts people off |
| What do projects bring? Talks | Brand Arrival → Talks Visible | Filter by source: `rtl.wtf`, `ltr.wtf` or `dddnd.app` |
| What do projects bring? Invitations | Brand Arrival → Invite Clicked | The same |
| Does one post lead to another? | Article Viewed → Article Engaged → Related Article Clicked | Whether previous and next work |

Plausible's docs don't say whether a source filter stays on a visitor through every step. Check it with the fourth test below before you trust it.

For routes that nobody planned, open **Explore** (user journeys), and look backwards from `Invite Clicked` and forwards from your top posts.

## Every month

Use the same kind of number every time: visitors, for one full month. Write how many people, not only percentages. With fewer than about 30 people in the first step, don't draw conclusions.

| | rtl.wtf | dddnd.app | Started on the blog | Started on the portfolio |
|---|---|---|---|---|
| Arrived | | | | |
| Saw a talk | | | | |
| Saw the invitation | | | | |
| Pressed it | | | | |
| Started a speaking form | | | | |

The first two columns are by source, and the last two by entry page, so one person can be in two of them. Write down releases, new posts and talks next to the month. A change after a release isn't proof that the release caused it.

On the projects' own dashboards, also look at how many people saw and pressed links to moriel.tech. Those clicks and the arrivals here won't match, because of blockers, shared links and missing sources. Don't divide one by the other.

## What we can and can't know

| | |
|---|---|
| **Measured** | Pages, clicks, things on screen, forms that somebody started |
| **A hint** | Opening the thank-you page probably means that a message was sent. Half a minute and half a post probably means reading. Pressing play on a video means wanting to watch |
| **Not measured** | Who anybody is, whether an email led to a talk, and whether somebody came back on another day |

Never match statistics with people who wrote in.

## Three things to try

One at a time, after at least a full month of numbers.

1. **A talk at the end of a post**, on the same topic. Readers may not know that she speaks. *Success:* more people in "Do readers discover speaking?". *Watch:* `Related Article Clicked` doesn't drop.
2. **The talk about RTL in rtl.wtf's "Where to next".** It's the closest match to what they just read. *Success:* more `Brand Link Clicked` with `place: next`. *Watch:* `Example Used` doesn't drop.
3. **A line about the speaker by the game's results**, where people just finished something she made. *Success:* more arrivals from `dddnd.app` that see a talk. *Watch:* `Game Started` with `start: again` doesn't drop.

## Releasing it

1. Merge all four pull requests with counting off. They don't depend on each other.
2. [Check the live sites](#check-the-live-sites).
3. Save the baseline, and upgrade Plausible.
4. Follow [Setting up Plausible](plausible-setup.md): rename, blog, then moriel.tech, on one day.
5. Do the four tests.
6. Add rtl.wtf and dddnd.app, each with its own `docs/plausible-setup.md`. Any day is fine.

### Check the live sites

After each release, and again after turning counting on. Use a new private window with no extensions, and open the browser's developer tools.

- [ ] Open the home page, one inner page, `/privacy`, and an address that doesn't exist, on each site.
- [ ] **Application** → **Cookies** stays empty, for every address listed there. (Chrome and Edge. In Firefox, it's **Storage**.)
- [ ] In **Network**, no response has a `Set-Cookie` header. Search for it with Ctrl+F.
- [ ] Nothing goes to YouTube until you press play. After that, YouTube may store things. That's the only exception.
- [ ] With counting off, searching Network for `plausible` finds nothing. The blog is different: until it's switched, it finds the script it has always used.
- [ ] With counting on, each page sends one `pageview`, to `plausible.io/api/event`. On `/privacy`, none.
- [ ] Start a game on dddnd.app and reload. The game is still there.

### Four tests after turning it on

Use a new private window for each, and watch Plausible's dashboard for **today**. It can take a minute.

| Do this | Expect |
|---|---|
| Open only the blog | One visitor in the Blog view and in both sites. None in Portfolio |
| Open only moriel.tech | One visitor in the Portfolio view and in both sites. None in Blog |
| Open a post → About in the menu → Talks → wait until you see a talk, then the invitation | One more at each step of "Do readers explore the portfolio?". One visitor in each view, and **one** in both sites |
| From rtl.wtf, follow a link to moriel.tech → open a post from there and read it for half a minute, past the middle | One more at each step of "Does the portfolio lead to reading?". The source is `rtl.wtf` on both hosts |

Tests from the same network and browser on the same day count as one visitor, even in a new private window. Use another browser or a phone's own connection for a clean count.

**If a step is missing:** check that the goal's name matches exactly, that the blocker is off, and that Network shows the event. If the blog shows nothing, see if its `COUNT_VISITS` is `shared` and it was deployed after that.

Also open the dates of your baseline again, and compare.

## Picking this up later

Everything up to "Upgrade Plausible" is ready in the repos. What's left needs Moriel's accounts. To continue with Claude, say:

> Read docs/brand-journeys.md in moriel.tech. I upgraded Plausible to Business. Walk me through docs/plausible-setup.md.
