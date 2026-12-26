---
title: "How migrating my tool to Jamstack made me a better open source denizen"
description: "Migrating neutrality.wtf from hackathon PHP to a Jamstack architecture."
cover: /img/talks/jamstackconf.webp
coverAlt: "Moriel presenting a slide titled \"neutrality.wtf: a micro-monolith with problems\""
deliveries:
  - event: Jamstack Conf
    date: "2021-10"
    format: talk
    eventUrl: https://2021--jamstackconf.netlify.app/talk/493b564f39ce/how-migrating-my-tool-to-jamstack-made-me-a-better-open-source-denizen
related:
  - { type: project, ref: neutrality-wtf }
---

## What it's about

[Neutrality:WTF](/projects/neutrality-wtf) started at a hackathon, and its PHP looked like it. This talk is about moving it to a Jamstack architecture, and what I got out of that besides a tidier tool.

To make the move, I had to separate what the tool does from how it looks. The part that swaps words became a small service, built on a general library. That made the tool easier to maintain and upgrade, and it gave other people something they can use in their own projects.

That's the "better open source denizen" part.

## Read more

I wrote about the same move for the Netlify blog: [why I did it](https://www.netlify.com/blog/2021/05/27/can-dynamic-sites-go-serverless/), and [how I did it](https://www.netlify.com/blog/2021/08/17/how-caching-microservice-outputs-led-to-a-7x-performance-improvement/).
