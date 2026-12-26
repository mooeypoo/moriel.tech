---
title: "When knowledge is free but the infrastructure isn't"
description: "Maintaining a community-based open source platform at scale in the age of LLMs."
themes: [architecture, ai]
deliveries:
  - event: Adventures in DevOps
    date: "2026-07-24"
    format: podcast
    eventUrl: https://adventuresindevops.com/episodes/280-knowledge-is-free-infrastructure-is-not
related:
  - { type: project, ref: what-ai-assumes }
---

## What we talk about

Wikipedia's knowledge is free. The servers are not. In this episode, we talk about what happens to a public, community-run platform when AI scrapers and crawlers show up in force.

- **Traffic:** most of the requests that are expensive to serve come from bots: 65%, according to the episode's notes. Blocking IP addresses doesn't work in practice, so what does? We talk about rate limits, caching, data dumps, and APIs made for heavy use.
- **Modernizing a monolith:** 25 years of PHP that runs more than 900 sites, while volunteer editors keep building their own tools on top of it.
- **AI and creativity:** language models predict the average. Internationalization, accessibility and a lot of human value live at the edges.

We also commiserate about low-quality AI pull requests in open source.

The episode page has the audio and a full transcript.
