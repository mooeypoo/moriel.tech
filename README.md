# moriel.tech

My personal site: talks, projects, videos, and a slider that shows it all as the web of 1989, 1997, or the future.

## Update the site

Everything you'd normally change is in `content/`. You can edit it on GitHub, and Netlify rebuilds the site.

| I want to… | Do this |
|---|---|
| **Promote another project** | Change `promote:` in `content/site.yml`, for example to `plotdevice` |
| **Change the homepage opening** | Edit `hero:` in `content/site.yml` |
| **Change the menu, social links or "As seen at"** | Edit the lists in `content/site.yml` |
| **Edit a project** | Edit its file in `content/projects/` |
| **Add a project** | Copy a file in `content/projects/`. The file name becomes its address |
| **Change the colors** | Edit the list at the top of `assets/css/base.css` |

A project can be promoted once its file has a `promo:` block, with its own button, text, color and pictures. `content/projects/plotdevice.md` is a good one to copy. Use a light color, because dark text goes on top of it.

If `promote:` has a typo, the build stops and lists the names that work. The live site stays as it was.

## Work on it locally

Needs Node 24.

```bash
npm install
npm run dev        # http://localhost:3000, updates as you edit

npm run build      # build the site
npm test           # lint, types, and browser tests against the build
```

## How it's organized

| | |
|---|---|
| `content/` | All text and settings |
| `pages/`, `components/` | Pages, and the pieces they use |
| `eras/` | One folder per retro era: its frame and its styles |
| `composables/useEra.ts` | Which era is showing |
| `tests/` | Every page in every era, accessibility, and the slider |

To learn why it's built this way, read [the requirements](docs/redesign/PRD.md), [the stack decision](docs/adr/0001-stack.md) and [the content and promotion decision](docs/adr/0002-content-and-promotion.md). The redesign's progress is in [milestones](docs/redesign/milestones.md).

## Credits

* Made with :coffee: by Moriel Schottlender ([@mooeypoo](https://github.com/mooeypoo))
* 1997 background: <a href="https://commons.wikimedia.org/wiki/File:Mars_and_Comet_Siding_Spring.jpg">NASA Hubble</a>, <a href="https://creativecommons.org/licenses/by/2.0">CC BY 2.0</a>, via Wikimedia Commons
* 2000 [notebook clipart](http://clipart-library.com/clipart/145950.htm)
* Fonts: [Anybody](https://github.com/Etcetera-Type-Co/Anybody) and [Familjen Grotesk](https://github.com/Familjen-Sthlm/Familjen-Grotesk), under the [SIL Open Font License](public/fonts/OFL.txt)
