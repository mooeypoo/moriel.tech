# moriel.tech

My personal site: talks, projects, videos, and a slider that shows it all as the web of 1989, 1997, or the future.

## Update the site

Everything you'd normally change is in `content/`. You can edit it on GitHub, and Netlify rebuilds the site.

**Adding a talk, podcast or project?** Follow [Adding things to the site](docs/adding-content.md).

**What's still to do?** See the [to-do list](docs/todo.md).

| I want to… | Do this |
|---|---|
| **Promote another project** | Change `promote:` in `content/site.yml`, for example to `plotdevice` |
| **Change the homepage opening** | Edit `hero:` in `content/site.yml` |
| **Change the series on the homepage** | Edit `series:` in `content/site.yml` |
| **Change the menu, social links or "As seen at"** | Edit the lists in `content/site.yml` |
| **Edit a project** | Edit its file in `content/projects/` |
| **Add a project** | Run `npm run new project "My project"`, or copy `content/projects/_template.md`. The file name becomes its address |
| **Add a talk or podcast** | Run `npm run new talk "My talk"`, or copy `content/talks/_template.md` |
| **Add another time I gave a talk** | Add an entry under `deliveries:` in that talk's file |
| **Choose what's featured on the homepage** | Edit the `featured:` lists in `content/site.yml`, in the order you want |
| **Turn the promotion popup on or off** | Change `promotePopup:` in `content/site.yml` to `true` or `false` |
| **Change the popup text** | Edit `popup:` in the project's file, for example `content/projects/plotdevice.md` |
| **Hide something** | Add `draft: true` to its file |
| **Edit my bios, topics, photos or testimonials** | Edit `content/speaker.yml`. It fills the Speaking page and the form |
| **Update the Now page** | Edit `content/pages/now.md`, and change the `updated:` date |
| **Show a new post or video** | Nothing. [It happens by itself](docs/automatic-updates.md) |
| **Edit the About page** | Edit `content/pages/about.md` |
| **Edit the Privacy page** | Edit `content/pages/privacy.md` |
| **See how visits are counted** | Read [Counting visits](docs/analytics.md) and [Brand journeys](docs/brand-journeys.md). It's off until you turn it on |
| **Change the colors** | Edit the list at the top of `assets/css/base.css` |

A project can be promoted once its file has a `promo:` block, with its own button, text, color and pictures. `content/projects/plotdevice.md` is a good one to copy. Use a light color, because dark text goes on top of it.

If something is missing or misspelled, the build stops and says which file and what to fix. The live site stays as it was. To check it yourself, run `npm run validate`.

## Work on it locally

Needs Node 24.

```bash
npm install
npm run dev        # http://localhost:3000, updates as you edit

npm run build      # build the site
npm run links:outside   # look for broken links to other sites
npm test           # lint, types, and browser tests against the build
```

## How it's organized

| | |
|---|---|
| `content/` | All text and settings |
| `content.schema.ts` | Every field a content file can have |
| `pages/`, `components/` | Pages, and the pieces they use |
| `eras/` | One folder per retro era: its frame and its styles |
| `analytics/` | Counting visits without cookies, when it's turned on |
| `scripts/fetch-latest.ts` | Gets the newest posts and videos before each build |
| `scripts/make-pictures.ts` | Makes phone-sized, tiny (for 1992) and shareable copies of every cover before each build |
| `scripts/make-share-cards.ts` | Draws the picture that shared links show, for pages without a wide picture |
| `scripts/check-links.ts` | Stops the build when a link inside the site is broken |
| `netlify/functions/` | The daily check for new posts and videos |
| `pages/[...lost].vue` | The page for addresses that don't exist. Its jokes are in `eras/<year>/Lost.vue` |
| `composables/useEra.ts` | Which era is showing |
| `tests/` | Every page in every era, accessibility, the slider, and that the site sets no cookies |

To learn why it's built this way, read [the requirements](docs/redesign/PRD.md), [the stack decision](docs/adr/0001-stack.md) and [the content and promotion decision](docs/adr/0002-content-and-promotion.md). The redesign's progress is in [milestones](docs/redesign/milestones.md).

## Credits

* Made with :coffee: by Moriel Schottlender ([@mooeypoo](https://github.com/mooeypoo))
* 1997 background: <a href="https://commons.wikimedia.org/wiki/File:Mars_and_Comet_Siding_Spring.jpg">NASA Hubble</a>, <a href="https://creativecommons.org/licenses/by/2.0">CC BY 2.0</a>, via Wikimedia Commons
* 2000 [notebook clipart](http://clipart-library.com/clipart/145950.htm)
* Fonts: [Anybody](https://github.com/Etcetera-Type-Co/Anybody) and [Familjen Grotesk](https://github.com/Familjen-Sthlm/Familjen-Grotesk), under the [SIL Open Font License](public/fonts/OFL.txt)
