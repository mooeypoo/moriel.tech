# moriel.tech redesign: requirements

What the site is for, what each page must do, and the rules it has to keep.

- **How it's built:** [ADR 0001](../adr/0001-stack.md) (stack) and [ADR 0002](../adr/0002-content-and-promotion.md) (content files and promotion)
- **What's done and what's next:** [milestones](milestones.md)
- **How to update the site:** [README](../../README.md)

---

## 0. The design
The direction is called **Eye level**: Moriel on stage, big type, and whole fields of color.

| | |
|---|---|
| Type | Anybody for headings, Familjen Grotesk for text |
| Hero | The stage photo beside the headline |
| Era control | A dial fixed to the bottom of every page |
| Promotion | A full field in the promoted project's color, with its title across the page |
| Projects on the homepage | One large poster at a time |
| Project page | Giant title, with links in a bar that stays visible |

---

## 1. Summary
Rebuild moriel.tech (repo `mooeypoo/moriel.tech`, hosted on Netlify) into a speaker and creator site that represents Moriel's current brand: **human-centered software engineering and architecture**, with real experiments, a physicist's toolkit and humor as the method.

The site must:
1. Make it easy to **book her** for talks, podcasts, workshops and comedy.
2. Send people to **YouTube** and **DDDnD**.
3. Showcase talks and projects through **on-site write-ups**.
4. Keep the signature **time-travel era slider**.
5. Be **trivially easy to update**: one markdown file per item, and featured content chosen by configuration rather than code.

## 2. Goals and non-goals
**Goals**
- G1: A visitor can tell who Moriel is and what she offers within 5 seconds of landing (hero, credibility line, two CTAs).
- G2: An event organizer can find topics, formats, availability, a video, bios and a booking form without emailing first.
- G3: One project is promoted on every relevant surface. It is DDDnD for now, and changing it means editing one line.
- G4: Adding a talk, podcast or tool means adding one markdown file and committing. Changing what's featured means editing one config value.
- G5: Blog and YouTube content shows up automatically, with no manual edits and no duplicated posts.
- G6: Every era of the slider renders the same content model.
- G7: Lighthouse ≥ 90 in performance, accessibility, best practices and SEO on the "today" era. WCAG 2.1 AA.

**Non-goals**
- Hosting blog posts. The blog stays at blog.moriel.tech (Astro).
- A CMS UI. Git plus markdown is the CMS.
- Analytics dashboards, newsletter or comments.
- Redesigning DDDnD, the blog or other project sites.

## 3. Audiences
| Audience | Needs | Primary path |
|---|---|---|
| Event organizers / conference committees | Topics, a past-talk video, credibility, logistics, booking | Hero → Invite me → /speaking |
| Podcast hosts | Pitch, sample topics, past episodes, contact | /speaking (podcast section) |
| Engineers and learners | Ideas, videos, tools to try | Series, Latest, Projects |
| The curious (via DDDnD, social links) | What is this person about? Fun things | DDDnD, Playground, About |

## 4. Decisions (from Moriel)
| # | Decision |
|---|---|
| D1 | Positioning: human-centered engineering and architecture leads. Physics is a tool, not the headline. Hero headline draft: "Software is human." |
| D2 | **Keep the era slider**, persistent and reachable on every page. Each era must evoke the web of its year (§8). |
| D3 | Palette: **Magenta night** (magenta primary + gold secondary). Final tokens and verified contrast in §9.1. DDDnD keeps its own gold wherever it is promoted. |
| D4 | Stack: Nuxt 4 and Nuxt Content, without Vuetify ([ADR 0001](../adr/0001-stack.md)). |
| D5 | Content in **markdown with validated frontmatter**, migrated from the hard-coded `stores/era.ts` object. |
| D6 | "Read more" opens an **on-site write-up, then links**. It never links straight off-site, unless the item sets `detail: false`. |
| D7 | Projects must be **easy to add**, and featuring must be **configurable**: chosen, latest or random, shown in a carousel or slider. |
| D8 | **Write-ups are drafted** from Moriel's READMEs and posts. Moriel edits them. Drafts must be clearly marked. |
| D9 | Comedy (tech standup) is a bookable format. |
| D10 | Availability: remote anywhere. Travel is covered for every in-person event, NYC included, and accommodation is covered outside NYC. Wording is in §7.6. |
| D11 | Use the title "Principal Software Engineer" everywhere. |

## 5. Information architecture
| Route | Notes |
|---|---|
| `/` | See §7.1 |
| `/projects` | Grouped and filterable |
| `/projects/[slug]` | Write-up plus link panel |
| `/talks` | Featured, then the archive table |
| `/talks/[slug]` | Write-up plus deliveries |
| `/speaking` | Booking hub |
| `/about` | Story, other hats, credits and thanks (absorbs `/credits`; redirect it) |
| `/now` | Dated "what I'm focused on" page |
| `/contact` | Same form as /speaking, preset to "Something else". `/thanks` stays as the form success page |
| `/videos` | Series cards plus latest videos, linking to YouTube |
| `/llms.txt` | AI-readable bio and key links |

**Header:** name and avatar · Talks · Projects · Videos · About · Now · **the promoted project** (in its own color) · **Invite me** (primary).
**Era slider** reachable from every page. **Footer:** YouTube · LinkedIn · Bluesky (`bsky.app/profile/moriel.tech`, `rel="me"`) · Mastodon (`rel="me"`) · GitHub · X · RSS, plus the line "Physics is awesome, software is human." and credits.

Redirects: `/credits` → `/about#credits-and-thanks`. Keep `?era=` URLs working.

## 6. Content model
All content lives in `content/` . Every collection has a schema validated at build time, and **an invalid file fails the build** with a readable error.

File names and examples are in [ADR 0002](../adr/0002-content-and-promotion.md).

### 6.1 `projects/*.md`
```yaml
title: string                      # required
tagline: string                    # required, ≤ 120 chars, card + meta description
group: games | experiments | tools | products | playground | archive   # required
status: live | beta | soon | archived        # required
url: string (url)                  # optional shortcut = primary link
links:                             # optional, rendered in the link panel in order
  - { label: string, url: url, kind: play|visit|source|docs|download|video|post|other, primary?: bool }
cover: image path                  # optional; falls back to the og:image of `url`, then a generated tile
coverAlt: string                   # required when cover is set
themes: [theme-slug]               # optional
related: [ {type: project|talk|post|video, ref: slug-or-url, label?} ]
added: date                        # required; drives "latest"
started?: date · stack?: [string] · license?: string
promo: block                      # only for projects that may be promoted, see ADR 0002
detail: bool = true                # false = the card links straight to the primary link, no page
draft: bool = false                # hidden in production
reviewed: bool = false             # false = drafted write-up, not yet edited by Moriel; shows a dev-only "needs review" badge
```
Body = the write-up (target 150–400 words, with sections such as *What it is / Why I built it / How it works / Use it*).

### 6.2 `talks/*.md`
```yaml
title, description (1 line), themes[], featured: bool, cover?, coverAlt?, draft, reviewed
deliveries:                        # ≥ 1
  - event: string                  # required
    date: date                     # required (year-only allowed: 2017)
    format: keynote|talk|workshop|lightning|livestream|podcast|panel|comedy
    city?: string · eventUrl?: url · video?: url · audio?: url · slides?: url · transcript?: url
related: [...]                     # same shape as projects
```
Body = abstract and context. The archive table renders **one row per delivery**. The talk page renders all of them in a "Given at" table.

### 6.3 `themes/*.md`
`title, blurb, order` · body = a longer explanation. Talks and projects reference themes, and the homepage "What I work on" cards list their linked items automatically.

### 6.4 Singletons
- `site.yml`: hero (eyebrow, headline, lead, CTAs), "as seen at" list (or `auto` = featured talks' events), nav, socials, and **homepage modules config** (§6.5).
- `speaker.yml`: bios (30/75/150 words), intro script, pronouns, pronunciation, location, A/V needs, availability text, topics (title, blurb, audience, tags), formats, testimonials.
- `pages/about.md`, `pages/now.md` (with `updated: date`).

### 6.5 Featuring (configurable, D7)
```yaml
# site.yml
promote: dddnd               # the promoted project, in every era
home:
  projects:
    mode: chosen             # chosen | latest | random
    featured: [wikirealms, what-ai-assumes, rtl-wtf, plotdevice]   # in this order
    count: 8                 # items in the carousel
    visible: 4               # cards visible at once on desktop (1 on mobile)
    pinned: [wikirealms]     # always first in any mode (optional)
    exclude_groups: [archive]
  talks:
    mode: chosen             # featured: true, newest delivery first
    count: 3
```
- `chosen` = the `featured` list, in its order. The promoted project is left out, so it never appears twice.
- `latest` = newest `added` first.
- `random`: the static build renders the `latest` order. After hydration, the client shuffles the eligible pool (same `exclude_groups`) once per page view. This avoids hydration mismatches and keeps the HTML deterministic for SEO.
- The projects are shown one large poster at a time. The control must be operable by keyboard, touch and screen reader (for a carousel: `aria-roledescription="carousel"`, labelled controls, every item reachable), with **no autoplay** (or off by default and paused on hover or focus).

### 6.6 Adding things (must be documented in the README)
- `content/projects/_template.md` and `content/talks/_template.md`, with every field commented.
- Optional helper: `npm run new project "Name"` / `npm run new talk "Title"` scaffolds a file from the template, with a slug and today's date.
- Minimum viable project file: `title, tagline, group, status, url, added` plus one paragraph.

### 6.7 Automatic content (no files)
- **Blog:** `https://blog.moriel.tech/latest-posts.json` (exists today). Use title, description, date and url.
- **YouTube:** channel RSS `https://www.youtube.com/feeds/videos.xml?channel_id=UCaTpPi_jLvEHqlgNY55qzMw`. Use title, published date, link and thumbnail (`i.ytimg.com/vi/<id>/mqdefault.jpg`). Exclude Shorts if they can be detected; otherwise leave them in.
- **Series:** defined in `site.yml` (name, blurb, blog section URL, YouTube playlist URL). The latest item is matched by blog section or playlist.
- Fetch both feeds **when the site is built**, failing soft: if a feed is down, the build still succeeds and the module shows a link instead.
- **Freshness:** the blog's deploy triggers a rebuild, with a daily rebuild as backup ([ADR 0002](../adr/0002-content-and-promotion.md)).

## 7. Page requirements and acceptance criteria
Each page lists its **content and order** (required) and acceptance criteria.

### 7.1 Home (`/`), in this order:
1. **Hero:** credibility line · headline · lead · CTAs "Invite me to speak" (→ /speaking) and "Watch on YouTube". Photo.
2. **As seen at:** event and show names from `site.yml` or the featured talks.
3. **What I work on:** theme cards (from `themes/`), each listing linked counts or items.
4. **Promotion band:** the promoted project, with its art, pitch, *Play* (primary link) and *Read the story* (detail page). It uses that project's own color.
5. **Talks and podcasts:** one embedded featured video (lazy: a thumbnail-click facade, no YouTube iframe until clicked) plus up to 3 featured cards, and "All N talks & podcasts →".
6. **Series:** one block each from `site.yml`. The latest item arrives in M6.
7. **Featured projects** (carousel or other rotating presentation): §6.5.
8. **Latest** (arrives in M6): 3 videos plus 3 posts, interleaved by date, linking out.
9. **Invite band:** formats list and a CTA to /speaking.
10. **Promotion popup** ("Stakeholder Ping" for DDDnD), only while `promotePopup` in `site.yml` is `true`: on every page except contact and speaking, once per visit (sessionStorage), dismissible, reachable by keyboard, respects reduced motion, and never covers primary CTAs on mobile.

*Acceptance:* every section renders from content or config with no hard-coded items. Removing all `featured` flags degrades gracefully, for example to latest.

### 7.2 Projects index (`/projects`)
- The promoted project at the top. Then one wall of cards: the `featured` list first, the rest newest first. Every row is full, whatever the number of cards. Archived projects are a short list at the end. The retro eras list projects by group.
- Filter chips by group, with the URL hash reflecting the filter.
- Each item shows its cover, title, status badge and tagline, with "Read more →" to its detail page (or straight out if `detail: false`).

### 7.3 Project detail (`/projects/[slug]`)
- Breadcrumb, badges (status, group), title, tagline, cover, and the **markdown body**.
- **Side panel** (or an equivalent placement that keeps links visible while reading):
  - Links: the primary link styled as the main action, then the rest, with external links marked ↗
  - Related: posts, videos, talks, projects
  - Facts: status, started, stack, license
- Meta: title, description = tagline, og:image = cover, canonical.
- If `reviewed: false`, show a "draft write-up" badge **in dev and preview builds only**.
- *Acceptance:* a project with only the minimum fields renders a complete page.

### 7.4 Talks index (`/talks`)
- The first featured talk with a video, large and playable. Then the other featured talks as cards, then the full archive **table, one row per delivery**: year · title · event and format · best link. Filter chips for the kinds that exist. Ends with an invitation to book.

### 7.5 Talk detail (`/talks/[slug]`)
- Write-up, a "Given at" table (date, event, city, links), a side panel (watch or listen, slides, related), and a "Want this talk? Invite me" CTA.
- A delivery with no media links still renders, with no broken buttons.

### 7.6 Speaking (`/speaking`)
- Intro.
- **Topics** (from `speaker.yml`):
  - Who Does the AI Fail?
  - Evolving Wikipedia with DDD
  - Engineering at Speed
  - The Physics of Software
- **Formats:**
  - keynote/talk
  - DDDnD workshop
  - panel/fireside
  - podcast guest
  - tech standup set
- **Availability text** (default):
  > I'm based in New York and speak remotely anywhere. For in-person events I ask that travel be covered, and for events outside the NYC area, travel and accommodation. Running a community event on a shoestring? Tell me about it. *Talks are given in a personal capacity unless noted.*
- **Testimonials** (the section is hidden if none exist).
- **Speaker kit:** bios with **copy buttons**, headshot downloads, podcast one-sheet (optional), facts (pronouns, pronunciation, location, A/V needs), and the optional "Views are her own." line for non-Wikimedia events.
- **Form** (§7.7).

### 7.7 Booking and contact form (one component)
- Netlify Forms, with the honeypot kept. **Keep the hidden `era` field.**
- First field: "I'm reaching out about…": Speaking at an event / Workshop / Comedy set / Podcast or interview / Something else.
- Conditional fields:

| Type | Fields |
|---|---|
| Speaking / Workshop / Comedy | event name and URL · dates · city or remote · audience size and type · topic (select from speaker topics + "open") · travel covered? (yes/no/not sure) |
| Podcast | show name and URL · audience · topic · recording date · format (audio/video) |
| Something else | message only |

- In-person request with "travel covered = no": show the inline note "Remote works great too!".
- The subject includes the type and event (`[Speaking] DDD Europe 2027`), via a hidden field set on submit.
- /speaking presets "Speaking", /contact presets "Something else". The query param `?type=podcast` presets that type.
- Accessible labels, error messages and focus management. Works with JS disabled: CSS picks the fields, and browsers without `:has()` show all of them.

### 7.8 About, Now, Videos
- **About:** story (draft from existing bios), photo, "Other hats" (fiction at fiction.moriel.tech, science writing at SmarterThanThat, comedy at technically.lol), and Credits & thanks (migrate `awesomePeople` and the credits content).
- **Now:** markdown with `updated`. Link to nownownow.com.
- **Videos:** series cards plus the latest 12 videos, with a Subscribe CTA.

## 8. Era system (signature feature)
**Required (what the slider must do):**
- Eras: 1989 · 1992 · 1997 · 2000 · 2012 · 2018 · today · future.
- The slider stays, and it is **reachable from every page** on every screen size (D2).
- **Each era must unmistakably read as the web of its year.** A visitor who lived through it should recognize it at a glance, and someone who didn't should feel the joke. Its typography, layout conventions, colors and decorations should be faithful to that era's web, not a generic "retro" filter.
- **All eras render the same content model.** Adding a content file makes it appear in all 7 eras with no other change. **No era may hide content**: an era can restyle, rearrange or decorate, but every item and every booking path stays reachable.
- **State:** `?era=` in the URL (shareable; it already exists, keep it), then localStorage, then the default "today". Switching is instant and client-side.
- Keyboard-operable and labelled (for example `aria-label="View this site as the web of…"` with `aria-valuetext` on a slider).
- A clear way back: keep the spirit of today's "You are viewing this page through the lens of …" notice with a "back to today" action.
- `prefers-reduced-motion` disables era animations (marquees, loaders, blinking, toast motion).
- Body text in every era meets AA contrast, even where the era's real-world look didn't. Era styles never leak into other eras.

**Inspiration, not a spec** :
- **1989–1992:** plain hypertext. Default serif, blue underlined links, `<hr>`s, bulleted lists, a CERN-page feel.
- **1997:** Geocities/Netscape. Tables for layout, tiled or starfield backgrounds, an "under construction" banner, a marquee, a visitor counter, a guestbook, "best viewed in Netscape".
- **2000:** early-2000s personal sites. Clip art, notebook/paper textures, Flash-intro energy, splash pages, web buttons (88×31).
- **2012:** skeuomorphism and Web 2.0. Glossy buttons, gradients, drop shadows, leather or linen textures, rounded "badge" corners.
- **2018:** flat illustration, soft cards, and requests: notifications, a newsletter, a new privacy policy. All pretend, and nothing covers the page.
- **Future:** a parody of AI. A pretend assistant interrupts every page, and never changes or covers the content. It says that it's a parody, and there is always a way back.

## 9. Visual design
**Required:** the colors in §9.1, the contrast targets in §9.2, and the promoted project's own color wherever it is promoted. DDDnD's is gold, `#FFC83D`.

### 9.1 Magenta night: the palette (required)
| Token (role name) | Value | Use |
|---|---|---|
| `--bg` | `#1c0a20` | Page background |
| `--bg-2` | `#2a0f31` | Alternate section background |
| `--card` | `#2e1336` | Cards, panels |
| `--card-2` | `#22102a` | Card gradient end, inputs |
| `--deep` | `#170818` | Header, footer, deepest surface |
| `--tint-1/2/3` | `#3d1746` / `#341440` / `#43194d` | Chips, badges, highlighted rows, invite band gradient |
| `--line` | `#52265c` | **Decorative** dividers and card outlines only |
| `--line-strong` | `#9466a0` | **Borders that identify a control**: inputs, chips, segmented buttons, carousel arrows, era slider track |
| `--ink` | `#fbf2fb` | Body and heading text |
| `--soft` | `#ecd9ef` | Secondary text, leads |
| `--mute` | `#cdb1d2` | Metadata, captions |
| `--primary` | `#ff5fa8` | Primary buttons, links, active states (magenta) |
| `--secondary` | `#ffc83d` | Highlights, eyebrows, **focus ring** (gold) |
| `--accent` | `#7fd8ff` | Callouts, the "fun" badge (sparingly) |
| `--on-primary` / `--on-secondary` | `#111111` | Text on magenta or gold fills |
| focus indicator | gold (`--secondary`), clearly visible | Every focusable element |

### 9.2 Contrast requirements (required)
| Pair | Ratio (worst surface) | Needs |
|---|---|---|
| `--ink` / `--soft` / `--mute` text on every surface (bg, bg-2, card, card-2, deep, tints) | ≥ 7.28 : 1 | 4.5 (AA text) |
| `--primary` #ff5fa8 text/links on every surface | ≥ 5.02 : 1 | 4.5 |
| `--secondary` #ffc83d on every surface | ≥ 9.15 : 1 | 4.5 |
| `--accent` #7fd8ff on every surface | ≥ 8.87 : 1 | 4.5 |
| `#111` on primary button / on gold button | 6.70 / 12.21 : 1 | 4.5 |
| `#111` on accent callout | 11.84 : 1 | 4.5 |
| `--line-strong` control borders on every surface | ≥ 3.31 : 1 | 3.0 (1.4.11 non-text) |
| Focus indicator (gold) on every surface | ≥ 9.15 : 1 | 3.0 |
| DDDnD band text (`#ffd86b`, `#FFC83D`, `#e9dcc0` on the amber-dark gradient) | ≥ 8.94 : 1 | 4.5 |
| Toast text / subtitle on `#1b1405` | 14.38 / ≥ 4.99 : 1 | 4.5 |

**Rules that keep it passing, whatever the design:**
- `--line` (#52265c) is only 1.4–1.65 : 1 and must **never** be the only boundary of an interactive control. Use `--line-strong` for those.
- Don't put `--primary` text on `--tint-*` surfaces at small sizes without re-checking. It passes today (≥ 5.02), but it is the tightest pair.
- Don't lower text opacity below 0.8 on any token (the timebar hint at 0.8 is 6.15 : 1).
- The toast subtitle (`#a99a7a`) is the tightest text pair in the design. Don't darken the toast background or lighten the subtitle without re-checking.
- Retro eras have their own colors. Each era must independently pass AA for body text.
- Add an automated axe check (today + 1997 at minimum) to CI so token edits can't regress this silently.

## 10. Architecture
See [ADR 0001](../adr/0001-stack.md). The constraints behind it:
- Static output on Netlify, with every route prerendered.
- Netlify Forms works, so the form must be in the built HTML.
- Switching era is instant, without a page reload, and the URL keeps it.
- Content is validated, with readable errors.
- Node 24.

## 11. SEO, metadata, performance and accessibility
- Per-page title and description. og/twitter images: cover for detail pages, a branded default otherwise. Canonical URLs. `sitemap.xml`, `robots.txt`.
- JSON-LD: `Person` on home and about (name, jobTitle "Principal Software Engineer", sameAs: socials). `Event`/`CreativeWork` on talks is optional.
- `rel="me"` on the Mastodon and Bluesky links.
- Images: responsive, lazy, with width and height set. YouTube embeds behind a click facade.
- Budgets: home JS ≤ 120 KB gzipped (excluding era-specific chunks loaded on demand). LCP < 2.5 s on 4G.
- Accessibility: landmarks, a skip link, visible focus (§9.1), carousel and slider operable by keyboard, alt text from frontmatter (`coverAlt`), color contrast AA in every era (§9.2).

## 12. Migration plan
1. **Inventory:** export everything in `stores/era.ts` (`whatidoLinks.build/speak/write`, `awesomePeople`) and `content/whatido/*.md`, `content/credits/*.md`.
2. **Generate stubs:** one file per talk and project. Merge repeat deliveries (the RTL talk: LCA 2016, Strange Loop 2017, Women in Localization 2018). Use the verified data in Appendix A.
3. **Add new items:** the projects in Appendix B, including WikiRealms, Outrage as a Service and 33 Seconds.
4. **Draft write-ups (D8):** for each item, draft the body **only from Moriel's own sources**: the repo README, linked blog posts, the project site, talk abstracts and podcast pages. Set `reviewed: false`. **Never invent facts, numbers, quotes, opinions or anecdotes.** Where something is unknown, leave an HTML comment `<!-- TODO(Moriel): … -->`. Keep her voice: warm, first person, concrete, a little nerdy, with no hype words.
5. **Old "Write" publications** (Netlify blog posts, Wikimedia tech blog, opensource.com, Popular Science, Buffyverse physics, fiction): move them to About → "Elsewhere / other writing" as a simple list, not as projects.
6. **Remove** `content/hello.md` (a leftover template).
7. **Redirects** for removed routes.

## 13. Milestones
See [milestones.md](milestones.md).

## 14. Open items (Moriel)
- A/V needs, headshots for download, and any testimonials.
- Final wording about fees for `/speaking`.
- Which other tools to add beyond Appendix B.
- Whether `/videos` stays, or the menu links straight to YouTube.

## 15. Definition of done
- All acceptance criteria above are met. CI passes: lint, type-check, schema validation, build, link check (outbound links: warn; internal links: fail), and an axe contrast check.
- Lighthouse ≥ 90 ×4 on today-era home and one detail page. axe shows no serious or critical issues in today and 1997, and 0 `color-contrast` / `non-text-contrast` violations in today.
- The README explains, in under a page, how to add a project, add a talk, change featured items, change the promoted project and change the palette.
- The result is consistent with the design in §0.
- Every era is recognizable as the web of its year, with all content present.
- The deploy preview has been reviewed by Moriel before merging to `main`.

---

## Appendix A: talks and podcasts (verified data)
| Talk | Deliveries | Links |
|---|---|---|
| Evolving Wikipedia: A Case Study in Applying DDD | DDD Europe 2024 (talk) | video youtube.com/watch?v=IvTmHMAd7nY |
| Wait, ?tahW: The Twisted Road to Right-to-Left Language Support (incl. "Wait, it does ??tahW: How supporting Right-to-Left can expose your bad UX decisions" and "BiDi WAT??") | linux.conf.au 2016, Geelong (talk) · Strange Loop 2017 (talk) · Women in Localization, Aug 23 2018 (lightning) | LCA: ltr.wtf/talks/2016-11-02-linux-conf-au.html (embeds YouTube OCQd02hORJQ) · Strange Loop: youtube.com/watch?v=xpumLsaAWGw, event thestrangeloop.com/2017/wait-it-does-tahw-how-supporting-right-to-left-can-expose-your-bad-ux-decisions.html · WiL: ltr.wtf/talks/2018-08-23-bidi-wat.html (YouTube 17R_P_oRYnM from 2159s) |
| Internationalization when you're not localized | Remote Connect (2022, *inferred from the thumbnail filename; confirm*) | no live recording (the remote.com page is 404) |
| How migrating my tool to Jamstack made me a better open source denizen | Jamstack Conf 2021 | 2021--jamstackconf.netlify.app/talk/493b564f39ce/how-migrating-my-tool-to-jamstack-made-me-a-better-open-source-denizen (the old YouTube link is unavailable) |
| Right-to-Left (RTL) Support for Websites | Learn with Jason, 2021 (livestream) | codetv.dev/series/learn-with-jason/s4/right-to-left-rtl-support-for-websites |
| It's All Backwards: How the Human Element Makes Supporting BiDi Difficult | Internationalization & Unicode Conference 43, Oct 2019, Santa Clara | program PDF only: unicodeconference.org/iuc43/Conference_Program.pdf |
| How We Let Our Users Translate Wikipedia's Interfaces for more than 400 Languages and Locales | IUC 42, Sep 2018, Santa Clara | program PDF only: unicodeconference.org/iuc42/Conference_Program.pdf |
| Weaving Books into the Web, Starting with Wikipedia | Internet Archive, Oct 23 2019 (announced on its blog Oct 29) | blog.archive.org/2019/10/29/weaving-books-into-the-web-starting-with-wikipedia/ |
| When knowledge is free but the infrastructure isn't | Adventures in DevOps ep. 280, Jul 24 2026 (podcast) | adventuresindevops.com/episodes/280-knowledge-is-free-infrastructure-is-not (transcript available) |
| The Challenges of Modernizing MediaWiki's Monolith | Maintainable Software Podcast EP-188, Oct 22 2024 (podcast, 46 min) | maintainable.fm/episodes/moriel-schottlender-the-challenges-of-modernizing-mediawikis-monolith |

Existing thumbnails are in `public/screenshots/`.

## Appendix B: projects
| Project | Group | Status | Primary URL | Sources for the write-up |
|---|---|---|---|---|
| **DDDnD** (promoted) | games | live | dddnd.app | repo mooeypoo/DDDnD README, docs mooeypoo.github.io/DDDnD, DDDnD-packs README, blog posts "DDDnD: An Adventure Game About Shipping Software" and "I Made a Funny Game About Software Teams…", video "Software delivery is an adventure" |
| What AI assumes (GenAI localization experiments) | experiments | live | mooeypoo.github.io/experiment-genai-localization (+ `-copilot`) | the repo READMEs, blog post "What AI Exposed About Iterative Development", video youtube.com/watch?v=ehRD-ijK3aY |
| human-centered-skills + techbro-skills | experiments | live | github.com/mooeypoo/human-centered-skills · /techbro-skills | READMEs |
| rtl.wtf | tools | live | rtl.wtf | repo README, talks |
| Neutrality:WTF | tools | live | neutrality.wtf | Netlify blog posts (2021), Jamstack Conf talk |
| rtl.works | tools | live | rtl.works | repo |
| Paper Lion | tools | soon | github.com/mooeypoo/paperl10n | README |
| Plot Device | products | beta | plotdevice.app | site, plotdevice-releases repo |
| WikiRealms | playground | live | wikirealms.netlify.app | repo README, site |
| Outrage as a Service | playground | live | mooeypoo.github.io/outrage-as-a-service | repo README, site ("100% parody") |
| 33 Seconds | playground | live | 33seconds.netlify.app | repo README, site ("an unofficial pixel-art fan game") |
| Buffyverse calculator | playground | live/archived (check) | github.com/mooeypoo/buffycalculator | README |
| ChatMonitor · PlayingWithTime · TimelyActions (Minecraft plugins) | archive | archived | GitHub repos | existing descriptions (`detail: false`) |

Initial homepage `featured` (editable): WikiRealms, What AI assumes, rtl.wtf, Plot Device. Promoted: DDDnD.
