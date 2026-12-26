---
title: Paper Lion
tagline: Translate a website's docs and an app's interface side by side, right to left included.
group: tools
status: soon
url: https://github.com/mooeypoo/paperl10n
added: "2026-10-28"
themes: [localization]
license: GPL-3.0
cover: /img/projects/paper-lion.webp
coverAlt: Paper Lion showing English messages beside their Hebrew translations
---

## What it is

A desktop app for translators. Open a project's folder, and it shows you what there is to translate: each page or message in its original language, next to your translation.

You write, and it saves the files back where the project keeps them, in the same format. The project's own developers don't have to change anything.

The name is a pun. *l10n* is short for "localization", and it reads as "lion".

## What it does

- **Shows what needs you.** When someone edits the original, only the sections that changed are marked as outdated. You never have to redo the whole page.
- **Checks as you type.** If a placeholder, a plural or a link is missing from your translation, you get a gentle warning. It never stops you from saving.
- **Runs right to left from the start.** Each side of the screen has its own direction, so a Hebrew sentence with an English product name lands the right way.
- **Keeps to itself.** It runs on your computer, with no account, and sends nothing anywhere.

## Where it stands

It's early, and you can't download it yet. For now it runs from the source code. It works with documentation made with Astro Starlight or VitePress, and with interface messages in banana-i18n (the format MediaWiki uses) or gettext. An installer is next.
