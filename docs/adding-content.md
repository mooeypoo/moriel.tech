# Adding things to the site

Each talk and each project is one file. Add the file, and it appears in the lists, gets its own page, and shows up in every era.

You need four facts to add something. Everything else can wait.

## Add a talk, podcast or livestream

1. Create the file, in one of two ways:
   - **On your computer:** `npm run new talk "Title of the talk"`
   - **On GitHub:** open [`content/talks/_template.md`](../content/talks/_template.md) and copy its text. Then go to `content/talks/`, choose **Add file → Create new file**, name it like `title-of-the-talk.md`, and paste.
2. Fill in the title, a one-sentence description, and where and when it was. If you only know the year, write `"2019"`.
3. Commit. If you use a pull request, Netlify gives you a preview link.

This is a complete talk:

```markdown
---
title: "Title of the talk"
description: One sentence about it.
deliveries:
  - event: Event or podcast name
    date: "2019-10"
    format: talk
---
```

**You gave the same talk again?** Don't make a new file. Add another entry under `deliveries:` in the talk's file. If it had another name there, add `titleThere:`. To choose which time the page shows first, add `main: true` to it.

**Links go inside the delivery they belong to:** `video`, `audio`, `slides`, `transcript` and `eventUrl`. With a YouTube `video`, people can watch on the talk's page.

## Add a project

1. `npm run new project "Name"`, or copy [`content/projects/_template.md`](../content/projects/_template.md) on GitHub, as above.
2. Fill in the tagline, `group`, `status` and `url`.
3. Write a paragraph under "What it is".

If the project only needs a link and no page of its own, add `detail: false`.

The `/projects` page arranges its cards so every row is full. You never have to adjust it.

## Add a picture

1. Put it in `public/img/talks/` or `public/img/projects/`. On GitHub, open the folder and choose **Add file → Upload files**.
2. In the talk or project file, add both lines:

   ```yaml
   cover: /img/talks/my-picture.jpg
   coverAlt: What the picture shows, for people who can't see it
   ```

- JPG, PNG and WebP all work. About 1200 pixels wide is plenty, and the file must be under 500 KB.
- Each build makes a smaller copy for phones, and one for links shared on social sites. You only add one picture. A page with no picture, or with a phone screenshot, gets a drawn one with its title.
- For a YouTube video, the picture is at `https://i.ytimg.com/vi/VIDEO_ID/maxresdefault.jpg`. `VIDEO_ID` is the part after `v=` in its address.
- For a phone screenshot, add `coverTall: true`. It then stands on a colored tile instead of being cropped.
- Without a picture, the site makes a colored tile with words. Nothing looks broken.

## Choose what stands out

In [`content/site.yml`](../content/site.yml):

- `promote:` is the one project promoted everywhere.
- `home.projects.featured` and `home.talks.featured` are lists of file names. The order you write is the order you see, and the rest follow, newest first.
- `home.projects.mode` can also be `latest` (newest first) or `random` (a new order on every visit).
- On `/talks` and the homepage, the first featured talk with a YouTube video is the big one at the top.

## Turn the popup on or off

In [`content/site.yml`](../content/site.yml), set `promotePopup:` to `true` or `false`. The popup is for the promoted project, so check `promote:` too.

## Change the popup text

It's `popup:` in the promoted project's own file:

```yaml
popup:
  title: A quiet word
  text: Got a story in you? Try my writing app, Plot Device.
```

A project can have different words for each era, under `popupEras:`. DDDnD does.

When it's on, the popup comes once per visit, after about nine seconds. It waits while it would cover a button or the promotion itself, and it never appears on the contact or speaking pages.

## Change the Speaking page

Everything on it is in `content/speaker.yml`.

- **Topics** need a `title`. A `blurb`, an `audience` and a `link` are optional. Topics are also the choices in the form.
- **Formats** open the form when clicked. `type` is what the form chooses: `speaking`, `workshop`, `comedy`, `podcast` or `other`.
- **Testimonials** appear once there is one:

  ```yaml
  testimonials:
    - quote: What they said.
      name: Their name
      role: Organizer, Some Conference
  ```

- **`avNeeds`** appears under the photos once you fill it in.

You can send people straight to one kind of request, for example `moriel.tech/speaking?type=podcast#invite`.

## Change the About and Now pages

They are plain text files: `content/pages/about.md` and `content/pages/now.md`. Each `##` heading becomes a section on the page. On the Now page, change `updated:` when you edit it. The photos at the top of About are the `photos:` list.

## Change the menu

It's the `nav:` list in [`content/site.yml`](../content/site.yml). `eras:` gives a link another name in some eras, like "My weblog" in 1997. It's optional.

## Links to other sites

They open in a new tab by themselves, wherever you write them. Links within the site don't.

## Change an era

Every era shows the same content, so you never add anything twice. Headings and lines that both today's design and the older ones show are under `words:` in `content/site.yml`.

The tests check that no era leaves out a link or a paragraph that today has. Eras may add jokes.

What is special to an era is in its own folder, like `eras/1997/`:

- `Top.vue` and `Bottom.vue` hold the words and jokes around the page. 1992 has only a top.
- `skin.css` is how it looks.

The future is a parody of AI, so it also has a pretend assistant. Its jokes are all in `eras/future/remarks.ts`. The assistant looks at the headings, lists, tables and pictures of whatever page it's on, so new pages get remarks by themselves. It picks them at random. To add a joke, copy a line in any of the lists. If you add a new kind of joke, describe it for screen readers in `eras/future/Explained.vue`. The typos of "Humanize" are in `eras/future/voice.ts`. It never changes the page's own words, and it never adds anything to a message that somebody sends you.

If something moves for more than five seconds, give people a way to stop it, like "Make it stop" in 1997. The tests check this.

## If something is wrong

The build stops and says which file to fix, for example:

```
content/talks/my-talk.md
    description: is missing
```

The live site stays as it was. To check before you commit, run `npm run validate`.

"Broken links" means that a page here links to something that doesn't exist on the site. The message says which link, and which page it's on. Broken links to other sites don't stop anything. To look for them, run `npm run links:outside` after a build.

## When you're hunting for old talks

Collect these for each one, and leave out what you can't find:

- Title, event and year
- Link to the video, episode or slides
- Link to the event's page about it
- One sentence about what it covered

To add an unfinished one, set `draft: true`. It stays hidden until you remove that line.

## "Draft text" notes on previews

Until you've edited a write-up, previews show a note above it. Add `reviewed: true` to the file when you're happy with the text. Visitors to the live site never see these notes.
