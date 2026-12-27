---
title: human-centered-skills
tagline: Skills that help AI agents question what software assumes about people.
group: experiments
status: live
draft: true # hidden until it's ready, see docs/todo.md
url: https://github.com/mooeypoo/human-centered-skills
added: "2026-03-11"
themes: [ai, localization]
related:
  - { type: project, ref: what-ai-assumes }
---

## What it is

A collection of skills for AI agents that look at software through a human-centered lens. They help an agent notice what a system assumes about people, and explain why it matters.

## Why it exists

AI tools are getting good at writing and reviewing code. What often gets missed is that humans are diverse. Our languages, scripts, names, cultures and accessibility needs are all different.

Localization gets treated as a translation problem. In practice, it's often a systems design problem, and it starts much earlier:

- A database that expects everyone to have a first name and a last name.
- A layout that breaks when the text gets longer.
- A form that rejects letters outside English.
- A workflow built for one language or one region.

Each of these looks reasonable while you're building it. Localization just exposes the assumption faster than most things do.

## What you can use today

- **Detect localization assumptions,** in specs, designs, database schemas, APIs and code.
- **Right-to-left-safe UI design.**

More are planned, including Unicode-safe text, layouts that survive longer text, and names and identities that work around the world. Suggestions are welcome, especially real examples of things that went wrong.
