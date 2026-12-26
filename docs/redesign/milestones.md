# Milestones

The new site is built on the `redesign` branch, one pull request per milestone. The live site doesn't change until `redesign` is merged into `main`.

| | What it adds | Status |
|---|---|---|
| **M0** | Design, colors, header, era slider, footer, homepage opening, promotion setting, browser tests | In review |
| **M1** | All content as files: talks, projects, themes, speaker details. The content validator and templates | Next |
| **M2** | Projects and talks: lists, filters, and a page for each | |
| **M3** | The rest of the homepage, featured projects, and the promotion popup | |
| **M4** | Speaking, About and Now pages, speaker kit, and the full booking form | |
| **M5** | Each retro era in full detail, and an accessibility pass | |
| **M6** | Automatic posts and videos, the Videos page, and rebuilds when the blog publishes | |
| **M7** | Write-up drafts for every project and talk, for Moriel to edit | |
| **M8** | Search and sharing details, link checks, and final speed and accessibility reports | |

## M1 in detail

1. Move everything from the old site: 10 talks given 12 times, all projects in PRD Appendix B, 4 themes. The old data is in `stores/era.ts` and `content/` on `main`.
2. Grow `scripts/check-promotion.mjs` into the validator described in ADR 0002, with tests that feed it broken files.
3. Add `_template.md` files and `npm run new`.

**Done when:** a missing field or an unknown name fails the build and names the file. The pull request accounts for every item from the old site.

## Before launch

- No page says "This page isn't built yet".
- Every `TODO(Moriel)` is answered or removed.
- Point the blog's build hook at `main` instead of `redesign`.
- Keep `public/sw.js` for about a year. It removes the old site's offline cache from returning visitors' browsers.

## After launch: the next version of the era slider

A brainstorm with Moriel first. Nothing here is decided.

- **Do the current eras hold up?** Does each still look like the web of its year beside the new design? What happens to "today" when it's old enough to be an era of its own? Is something missing between 2012 and today?
- **Which eras are worth adding?** How many stops can the slider hold before it's hard to use on a phone?
- **Should "the future" become "AI"?** The jokes would be about how AI builds things, or will build them. They need Moriel's voice. Old `?era=future` links must keep working.
