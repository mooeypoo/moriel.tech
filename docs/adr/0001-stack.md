# ADR 0001: Stay on Nuxt 4 and Nuxt Content, drop Vuetify

- **Status:** accepted, 2026-12-26
- **Date:** 2026-12-26
- **Requirements:** [PRD](../redesign/PRD.md) §6 (content), §8 (eras), §10 (architecture), §11 (budgets)

## Decision

Keep Nuxt 4 and Nuxt Content v3. Remove Vuetify, `@mdi/font` and Pinia. Write the design as plain Vue components and CSS custom properties. Add our own content validator, because Nuxt Content does not enforce schemas.

There is no framework switch.

## Why

The era slider decides this. Switching era re-renders the whole page, on every route, instantly, with the same content. In Nuxt that is one reactive value and a set of lazy-loaded layouts. In Astro each page body would have to become one large island, which gives up most of what Astro is good at.

| PRD §10 constraint | Nuxt 4, no Vuetify | Astro with islands |
|---|---|---|
| Static output, every route prerendered | Yes (tested) | Yes |
| Netlify Forms | Yes. The form must be in the deployed HTML | Yes |
| Instant client-side era switch | Native | Works, but the page becomes one island |
| Validated content collections | **Not enforced. We add a validator** (below) | Built in, fails the build |
| Node 24 | Yes (tested on 24.22) | Not tested |
| Migration | The current site is already Vue | Port the shell and every era |
| Shared conventions with the blog | Same frontmatter style, different framework | Same framework |

Astro wins on content validation and on matching the blog. Neither outweighs the slider.

## What I tested

A throwaway project, outside this repo: Nuxt 4.7.1, Nuxt Content 3.17.1, Node 24, static preset, two content files, a home page, a `[slug]` page and one lazy-loaded era component.

| Check | Result |
|---|---|
| `[slug]` pages prerender | Yes, found by crawling links |
| JavaScript referenced by the home page | About 81 KB gzipped, before our own components. The budget is 120 KB |
| Current site, for comparison | About 387 KB gzipped of JS and CSS (last local build, not a fresh one) |
| Content file with a missing field and an invalid `group` | **Build passed, and the broken page was published** |
| Same, with zod 3 instead of zod 4 | Same: build passed |
| Throwing an error from Nuxt Content's `content:file:afterParse` hook | **Build still passed.** The file was dropped with a warning |
| A separate validation script using the same schema | Failed with exit code 1 and named the file and fields |

The hook is worse than no check, because a typo would make a project quietly disappear.

## How it will work

**Validation.** `scripts/validate-content.mjs` runs before `dev`, `build` and in CI. One schema file feeds both the validator and `content.config.ts`. It also checks what a per-file schema can't:

- every theme and `related` reference exists
- `coverAlt` is present when `cover` is set
- the promoted and featured projects in `site.yml` exist ([ADR 0002](0002-content-and-promotion.md) has the full list)

**Eras.** `useEra()` holds the state: `?era=`, then localStorage, then today. Prerendered HTML is always "today", which is what search engines see. A small inline script in the head reads the era before first paint, so a shared `?era=1997` link doesn't flash today's design first. The switch itself waits until Nuxt has finished hydrating. ADR 0002 records what goes wrong otherwise. Each retro era is a lazy chunk with its own scoped CSS. All eras receive the same content object.

**Content in the browser.** Pages query content at build time only. Nuxt Content can also query in the browser, but that downloads a SQLite build of about 880 KB (uncompressed). A CI check will fail if a page starts doing that.

**Forms.** Netlify finds forms by reading the deployed HTML, so the prerendered page must contain every field, including the conditional ones. That also gives us the no-JavaScript fallback the PRD asks for.

**Fresh feeds.** See [ADR 0002](0002-content-and-promotion.md).

## Consequences

- We write our own buttons, menu, slider and form fields, and own their accessibility. axe runs in CI on today and 1997.
- The validator is our code to maintain. If Nuxt Content starts enforcing schemas, we can delete most of it.
- The site and the blog stay on different frameworks.

## Sources

- [Nuxt Content: schema validators](https://content.nuxt.com/docs/collections/validators). Describes schemas as driving types and forms, and doesn't say that invalid files fail a build
- [Netlify: forms setup](https://docs.netlify.com/manage/forms/setup/)
- [Netlify: build hooks](https://docs.netlify.com/build/configure-builds/build-hooks/)
