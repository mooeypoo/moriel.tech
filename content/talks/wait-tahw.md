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

## From the linux.conf.au program

As the popularity and reach of FLOSS grows, so does the need to support more languages. Internationalization support varies greatly by language, because each language needs particular features that may or may not work properly. One of the most challenging problems in language support is dealing with languages that are right-to-left, and the 500 million speakers of RTL languages often find themselves at the very bottom of the heap.

In fact, the support of those languages – on Linux, other operating systems, and on the Web – is so abysmal that it is hard to find a single piece of software that properly supports all the necessary behaviors.

The effect of right-to-left languages extends beyond the writing and reading of the script. The direction of reading has a significant psychological effect – where your eyes shift on the screen, your expectations of where interface elements should be, and what you expect when typing in a bi-directional setting.

The issues become even more complicated in an environment that handles bi-directionality. The questions of how systems should behave when two languages of two different directions interact become almost mind boggling. And yet, these are behaviors that right-to-left users encounter on a regular basis, and the solutions that are offered today prove to be extremely lacking.

In this presentation, I will cover some critical aspects that right-to-left users run into when dealing with software and websites, and potential solutions that are available, while concentrating on what developers should look out for and remember when they consider support for RTL languages. I will discuss:

- Use cases for dealing with RTL scripts – visual vs. logical cursor movement, typing and selecting, and, worst (or best) of all, dealing with mixed content.
- Examples from Linux distributions like Debian; the use of RTL file names in the GUI and terminal, typing in RTL in editors, etc.
- Unicode’s bi-directional algorithm and how it is utilized in Linux and on the Web; examples of hidden characters like “LRM” and “RLM” that preserve the directionality of embedded scripts, or LRO/RLO that force certain directionalities in strings.
- How the Web does it in general, and how specifically we at the Wikimedia Foundation handle translations, Wikipedias in RTL languages, and mixed LTR/RTL content.
