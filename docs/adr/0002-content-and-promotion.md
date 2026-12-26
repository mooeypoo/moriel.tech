# ADR 0002: Content files, promotion and fresh posts

- **Status:** accepted. Moriel approved the promotion and blog choices on 2026-12-26
- **Builds on:** [ADR 0001](0001-stack.md)

## Decision

1. All content is markdown or YAML in `content/`. Every page, in every era, reads the same files.
2. One line in `content/site.yml` decides which project is promoted. The promo text, color and art live in that project's own file.
3. Featured projects are one ordered list in `site.yml`.
4. The blog triggers a rebuild of this site when it deploys. A daily rebuild is the backup.

## The files

```
content/
  site.yml              what is promoted and featured, hero, nav, socials, series
  speaker.yml           bios, topics, formats, availability
  projects/
    _template.md        copy this, every field explained
    dddnd.md            one file per project
    plotdevice.md
  talks/                one file per talk, with every time it was given
  themes/               the four "What I work on" themes
  pages/                about.md, now.md
```

### `site.yml`

```yaml
promote: dddnd            # change to: plotdevice
home:
  projects:
    mode: chosen          # chosen | latest | random
    featured: [dddnd, wikirealms, what-ai-assumes, rtl-wtf, plotdevice]
    count: 8
  talks:
    featured: [evolving-wikipedia, wait-tahw]
```

The promoted project is left out of the featured cards automatically. That is why `dddnd` can stay in the list: when something else is promoted, DDDnD takes its place among the cards.

### A project

These six fields and a paragraph are enough:

```markdown
---
title: Plot Device
tagline: A calm writing app for novels and stories.
group: products
status: beta
url: https://plotdevice.app
added: "2026-01-01"        # sample date, in quotes
---
What it is, why I built it, how to use it.
```

### The promo block

Only projects you might promote need one. It goes in the same file, between the `---` lines:

```yaml
promo:
  button: Try Plot Device          # menu button and popup link
  action: Download Plot Device     # main button in the big band
  color: "#a9c4cd"
  pitch: Your ideas, your plan and your chapters stay together…
  art: [plotdevice-board.webp]     # one screenshot, or a row of characters
  artAlt: The Plot Device story board…
  popup:
    title: A quiet word
    text: Got a story in you? Try my writing app, Plot Device.
    icon: plotdevice-mark.svg
  popupEras:                       # optional, a different joke per era
    - { era: "1997", title: …, text: … }
```

## What `promote` changes

The menu button, the homepage band, the band on `/projects`, the popup, and the promo color, in all seven eras.

It does not change things that are true whatever is promoted, such as the DDDnD workshop on `/speaking`.

## What stops the build

`scripts/validate-content.ts` runs before `dev` and `build`. It names the file and the field when:

- a field is missing, misspelled or has the wrong kind of value. `content.schema.ts` lists every field, and the site uses the same list
- a theme, a related project or talk, or a picture doesn't exist, or a cover has no description
- `promote` or `featured` names a project that doesn't exist, or is a draft
- the promoted project has no complete promo block
- the promo color has less than 4.5:1 contrast against the dark page or against the dark text placed on it
- the button label is longer than 16 characters, because it has to fit a phone header

## How the slider reads these files

```
content/*.md, *.yml  →  build  →  static page (today's design)
                                       ↓ page loads
                             ?era=  →  saved era  →  today
                                       ↓
                     that era's frame and styles, around the same content
```

Each page has two versions: today's design, and one plain version that every retro era styles. A retro era is a frame (its header, menu and decorations) plus a stylesheet, in `eras/`. It is downloaded only when someone visits that era. It receives content and never contains any. A new file therefore appears in every era without extra work.

### Tested

A throwaway Nuxt 4.7.1 project with real markdown files, a `site.yml`, seven placeholder era skins and four page types. It was built twice. The second build changed one word (`promote`) and added one project file.

- Both builds showed the right promotion, projects and markdown body in all 7 eras: 77 page and era combinations.
- Shared `?era=1997` links, reloads, and moving between pages all kept the era.
- No page downloaded the in-browser database.

It also exposed mistakes to avoid. The database one was found later, in the real site:

| Mistake | What happened | Rule |
|---|---|---|
| Changing era on `app:mounted` | 1997 content inside today's page | Wait for `app:suspense:resolve` |
| Updating the URL before reading it | A shared `?era=` link opened as today | Read the era once, first |
| Reading content with plain `useAsyncData` | Nuxt forgot the content on an era change, and downloaded the whole database to get it back | Use `useContent` |
| A label that changes width beside the slider | The slider moved under the pointer, so a drag to 1989 stopped at 1992 | Give the era label a fixed width |

Each one has a test in `tests/eras.spec.ts`.

## Fresh blog posts and videos

- The posts and videos are fetched when the site is built. If a feed is down, the build still passes and still shows links to the blog and the channel.
- **Blog:** a Netlify "deploy succeeded" notification on the blog calls this site's build hook. This is a setting in Netlify, so the blog repo doesn't change.
- **YouTube, and backup:** a Netlify scheduled function checks both feeds once a day, and rebuilds the site only if there's something new. Rebuilding every day could cost 450 of Netlify's credits a month, and its free credit plan has 300. A scheduled GitHub workflow was rejected, because GitHub turns those off after 60 days without changes to the repo.
- **If a feed is down,** the build reuses what the site showed last time, from its own `/latest.json`.

The `plotdevice-releases` repo already rebuilds plotdevice.app this way, by sending a POST with a JSON body to a Netlify build hook. What's new here is that Netlify sends it, instead of a GitHub workflow. That still has to be tested. If it doesn't work, a small workflow like the one in `plotdevice-releases` does the same job, and the daily check covers us until then.

Reading the feed in the visitor's browser was rejected. The blog's feed doesn't allow other sites to read it, so that would need a change to the blog.

## Sources

- [Netlify: deploy notifications](https://docs.netlify.com/deploy/deploy-notifications/)
- [Netlify: build hooks](https://docs.netlify.com/build/configure-builds/build-hooks/)
