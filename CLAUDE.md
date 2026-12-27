# Working on moriel.tech

One set of content, shown in eight eras: today's design, six older ones, and a parody of the future. The eras change how the site looks and which jokes surround it. They never change what it says.

## Content is the same in every era

1. **Facts and copy live in `content/`.** Never write them in `eras/`, and never write the same line in two layouts. A line that both layouts show goes under `words:` in `content/site.yml`.
2. **`eras/` holds only frames, styles and jokes.** Nothing there may say something about Moriel, a talk or a project that can go out of date.
3. **Some pages have two layouts: today's, and one for every other era.** If you change what one shows, change the other in the same commit.

   | Page | Today | Every other era |
   | --- | --- | --- |
   | `/` | `HomeToday.vue` and the `Home*.vue` it uses | `HomeRetro.vue`, `SeriesList.vue` |
   | `/projects` | `ProjectsToday.vue` | `ProjectList.vue` |
   | `/talks` | `TalksToday.vue` | `TalkList.vue` |
   | `/videos` | `VideosToday.vue` | `VideosRetro.vue` |
   | One project or talk | the `v-if="isToday"` half of `[slug].vue` | the `v-else` half |
   | The invitation at the end | `InviteBand.vue` | `RetroInvite.vue` |

   About, Now, Speaking and Contact have one layout, with small differences marked by `isToday`.

## After every change to content or layout

Do all of this before saying that it's done. Checking today's design is not enough.

1. `npm run build`. The tests run against the build, so an old build tests old content.
2. `npm run test:content`. It compares every page in every era with today's, in both directions.
3. Look at each page you changed in all eight eras, on a wide screen and on a phone: add `?era=1989`, `1992`, `1997`, `2000`, `2012`, `2018` or `future` to the address, or nothing for today.
4. `npm test` before opening a pull request.

In your summary, say which eras you looked at and what you didn't check.

## When a test fails

- Fix the layout or the content, not the test. Don't loosen a test, skip it or remove it to make it pass.
- `ON_PURPOSE` in `tests/same-content.spec.ts` lists the few words that may differ. Ask Moriel before adding to it.
- A test that quotes words you changed on purpose may be updated to the new words. Say so in the pull request.

## Also

- Pull requests go to `main`.
- How to add a talk, a project or a promotion: `docs/adding-content.md`.
