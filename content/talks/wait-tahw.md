---
title: "Wait, ?tahW: The Twisted Road to Right-to-Left Language Support"
description: "How supporting right-to-left languages can expose your bad UX decisions."
themes: [localization]
cover: /img/talks/strangeloop.webp
coverAlt: "Moriel at a lectern at Strange Loop 2017 beside a slide about the Unicode Bidirectional Algorithm"
deliveries:
  - event: Women in Localization
    date: "2018-08-23"
    format: lightning
    titleThere: BiDi WAT??
    video: https://www.youtube.com/watch?v=17R_P_oRYnM&t=2159s
  - event: Strange Loop
    date: "2017"
    format: talk
    titleThere: Wait, it does ??tahW
    main: true
    eventUrl: https://www.thestrangeloop.com/2017/wait-it-does-tahw-how-supporting-right-to-left-can-expose-your-bad-ux-decisions.html
    video: https://www.youtube.com/watch?v=xpumLsaAWGw
    slides: https://speakerdeck.com/mooeypoo/wait-it-does-tahw-how-supporting-right-to-left-can-expose-your-bad-ux-decisions
  - event: linux.conf.au
    date: "2016"
    format: talk
    city: Geelong, Australia
    video: https://www.youtube.com/watch?v=OCQd02hORJQ
  - event: Wikimedia Tech Talks
    date: "2015-11-02"
    format: talk
    titleThere: "Nothing Left but Always Right: The Twisted Road to RTL Support"
    video: https://www.youtube.com/watch?v=qmLdHuFRGgM
related:
  - { type: project, ref: rtl-wtf }
---

## What it's about

Supporting right-to-left languages isn't just translation and fonts. It makes you rethink where almost everything goes on the screen.

That's hard, and it's also useful. When you have to reconsider your design for people who read in the other direction, you start to notice problems that were hurting everyone all along. Fix those, and you get stronger code and a smoother experience in every language.

## Four times, four versions

- **Strange Loop** is about design: how right-to-left support exposes decisions that weren't great to begin with, and how to fix them.
- **linux.conf.au** goes deeper into the technical side: how a cursor should move through mixed text, file names in a terminal, and the hidden characters that hold a sentence together.
- **Women in Localization** got the lightning version, "BiDi WAT??": a quick look at the more mind-boggling effects of bad support.
- **Wikimedia Tech Talks** is where it started: what makes right-to-left hard on the web, which solutions there are, and what we were doing about it for Wikipedia's readers.

You can play with the examples yourself at [rtl.wtf](/projects/rtl-wtf).
