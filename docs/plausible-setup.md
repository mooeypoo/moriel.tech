# Setting up Plausible for moriel.tech and the blog

Both sites share one property in Plausible, called `moriel.tech`. It's the blog's existing property with a new name, so the blog's history stays. **Never delete the blog's property, and don't create a second one.**

You need the Business plan for funnels, event details (Plausible calls them custom properties) and user journeys.

## Before you start

- [ ] The pull requests for both sites are merged, with counting still off.
- [ ] [The live check](brand-journeys.md#check-the-live-sites) passes.
- [ ] You saved [the blog's baseline](brand-journeys.md#save-the-blogs-baseline-first).

## 1. Rename the blog's property

1. In Plausible, open the blog's site settings → **General** → **Site details**.
2. Next to the site's domain, press **Change**. Type `moriel.tech` and confirm.

Plausible accepts the old name for 72 more hours, so nothing is lost while you do the next step. After that it rejects it. Bookmarks and shared links to the old dashboard stop working.

If Plausible says that `moriel.tech` already exists, stop. It means there's another property with that name, and we need to decide which one to keep.

## 2. Switch the blog, on the same day

1. In Netlify, open the **blog's** project → **Project configuration** → **Environment variables**.
2. Add `COUNT_VISITS` with the value `shared`.
3. Go to **Deploys** and deploy again.

## 3. Turn on moriel.tech

The same, in **moriel.tech's** project, with the value `on`.

## 4. Add the goals

Site settings → **Goals** → **Add goal**. Names have to match exactly, including capitals.

The display name is only a label. `Site:` is moriel.tech, `Blog:` is the blog, and no mark means both.

**Pageview** goals. These don't cost anything:

| Path | Display name |
|---|---|
| `/posts/*/` | `Blog: Article Viewed` |
| `/speaking` | `Site: Speaking Destination Viewed` |
| `/thanks` | `Site: Message Page Viewed` |
| `/**` | `Brand Arrival` |

**Custom event** goals. Leave their custom properties empty:

| Event name | Display name |
|---|---|
| `Portfolio Viewed` | `Site: Portfolio Viewed` |
| `Section Selected` | `Site: Section Selected` |
| `Talks Visible` | `Site: Talks Visible` |
| `Talk Opened` | `Site: Talk Opened` |
| `Invite Visible` | `Site: Invite Visible` |
| `Invite Clicked` | `Site: Invite Clicked` |
| `Speaking Contact Started` | `Site: Speaking Contact Started` |
| `Contact Started` | `Site: Contact Started` |
| `Writing Link Clicked` | `Site: Writing Link Clicked` |
| `Timeline Used` | `Site: Timeline Used` |
| `Blog Index Viewed` | `Blog: Index Viewed` |
| `Article Engaged` | `Blog: Article Engaged` |
| `Related Article Clicked` | `Blog: Related Article Clicked` |
| `Portfolio Link Clicked` | `Blog: Portfolio Link Clicked` |
| `Recording Started` | `Blog: Recording Started` |
| `Video Started` | `Video Started` |
| `YouTube Link Clicked` | `YouTube Link Clicked` |

Then, under **Custom properties**, add: `place`, `way`, `section`, `kind`, `page`, `to`.

In the site's settings, leave Plausible's automatic tracking of outbound links, file downloads and forms off. The sites don't use it.

## 5. Add the funnels

Site settings → **Funnels** → **Add funnel**. Keep the order on **Sequential**. The steps are in [Brand journeys](brand-journeys.md#funnels).

## 6. Check that it works

Do [the four tests](brand-journeys.md#four-tests-after-turning-it-on).

## Undo

| Problem | Do this |
|---|---|
| Stop counting on moriel.tech | Delete `COUNT_VISITS` in its Netlify project, and deploy |
| Stop counting on the blog | Set `COUNT_VISITS` to `off` in its Netlify project, and deploy |
| Go back to how the blog was before | Change the property's domain back to `blog.moriel.tech`, delete `COUNT_VISITS` in the blog's Netlify project, and deploy. Turn off moriel.tech too |

Deleting `COUNT_VISITS` on the blog without changing the domain back doesn't work: the blog would send visits to a name that Plausible no longer knows.
