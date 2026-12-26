---
title: "Neutrality:WTF"
tagline: Flip the script on gendered language online.
group: tools
status: live
url: https://neutrality.wtf
added: "2017-08-26"
cover: /img/projects/neutralitywtf.webp
coverTall: true
coverAlt: "Neutrality:WTF home page on pink and blue stripes"
links:
  - { label: Why I moved it to serverless, url: https://www.netlify.com/blog/2021/05/27/can-dynamic-sites-go-serverless/, kind: post }
  - { label: How I made it 7 times faster, url: https://www.netlify.com/blog/2021/08/17/how-caching-microservice-outputs-led-to-a-7x-performance-improvement/, kind: post }
  - { label: The word-swapping library, url: https://github.com/mooeypoo/dom-word-replacer, kind: source }
related:
  - { type: talk, ref: jamstack-open-source-denizen }
---

## What it is

Give Neutrality:WTF the address of a page, and it shows you that page with the gendered words swapped, in both directions. The same article reads very differently when the script is flipped, and that's the point: to challenge how we perceive gendered language online.

## How it works

It started as a hackathon project, written in what I can only describe as a caffeine haze. After six years of small fixes, I rebuilt it in separate pieces: a simple site, a service that fetches the page, and a library that does the swapping.

That library, [dom-word-replacer](https://www.npmjs.com/package/@mooeypoo/dom-word-replacer), is free for anyone to use in their own tools.

Along the way I also made it much faster. Opening a page that somebody had already flipped went from about seven seconds to under one.

<!-- TODO(Moriel): what made you build it at that hackathon, and which hackathon was it? -->
