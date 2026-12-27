# Working on moriel.tech

One set of content, shown in eight eras: today's design, six older ones, and a parody of the future. An era changes how the site looks and adds its own jokes. It doesn't change what Moriel says.

## Content

- Facts and copy live in `content/`, and every era reads them from there. Don't write them in `eras/`. Lines that several layouts share are under `words:` in `content/site.yml`.
- Home, Projects, Talks, Videos, and each project and talk have two layouts: today's, and one for all the other eras. When you add, change or remove content in one, do the same in the other.
- An era may leave something out only when its design needs it, like 1989, which links to pictures instead of showing them. Say so in the pull request.

## Jokes

- Eras are meant to be funny. Extra words, fake buttons and silly notices are welcome, and don't need to match today's design.
- Jokes stay in `eras/` and around the content. They never change Moriel's words, or state something false about her, a talk or a project that a reader could believe.
- A reader should be able to tell that it's a joke. If one could pass for real content or a real notice, don't change it by yourself: tell Moriel which one, where it is, and what a reader might think.

## After changing content or a layout

1. Run `npm run build`, then `npx playwright test -g "has everything that today has"`. It checks that no era is missing a link or a paragraph. It ignores anything extra.
2. Look at the changed pages in every era: add `?era=1989`, `1992`, `1997`, `2000`, `2012`, `2018` or `future` to the address. Check that the content is all there, and that jokes don't look like part of it.
3. Say which eras you looked at.

If the test fails, restore the missing content instead of loosening the test.

Pull requests go to `main`, and `npm test` runs all the checks. To add a talk, a project or a promotion, see `docs/adding-content.md`.
