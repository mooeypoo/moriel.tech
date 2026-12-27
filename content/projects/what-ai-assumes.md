---
title: What AI assumes
tagline: Coding agents build the same small app step by step, and show what they assume about users.
group: experiments
status: live
url: https://mooeypoo.github.io/experiment-genai-localization/
added: "2026-02-27"
themes: [ai, localization]
links:
  - { label: What AI exposed about iterative development, url: https://blog.moriel.tech/posts/genai-localization-experiment-intro, kind: post }
  - { label: The same experiment with Copilot, url: https://mooeypoo.github.io/experiment-genai-localization-copilot/, kind: other }
  - { label: Source code, url: https://github.com/mooeypoo/experiment-genai-localization, kind: source }
  - { label: Video, url: https://www.youtube.com/watch?v=ehRD-ijK3aY, kind: video }
related:
  - { type: project, ref: human-centered-skills }
  - { type: talk, ref: when-knowledge-is-free }
---

## What it is

An experiment. I asked AI coding agents to build a small social app, one vague request at a time, the way requests really arrive: "add a user profile", "make it possible to add a user".

The twist is what I asked for at every step: spell out your assumptions, flag anything ambiguous, and explain how you decided.

I ran it twice, once with Cursor and Sonnet and once with Copilot. You can walk through each version step by step, with the working app, my prompt and the agent's own notes.

## What I was looking for

First, how small early choices shape everything that comes later. Second, what happens when a team says "we'll localize later". So I never hinted that translation was coming. I just asked for it along the way.

I had to restart the first run, because the agent worked out from the folder's name that localization mattered. Sneaky.

## What happened

- **Early decisions became constraints.** I asked for a way to set how users should be referred to. One agent added a display name, and the other added pronouns. Many steps later, only the one with pronouns handled gendered languages.
- **Users nobody planned for still showed up.** Both agents made usernames out of people's names, and assumed Latin letters. In the finished apps, a name in Hebrew gives you an empty "@" in one, and something like "@user10" in the other.
- **"Later" got expensive.** Localization isn't expensive because it's complicated. It's expensive because it was put off.

AI didn't invent any of these habits. It's a statistical mirror of how our industry already builds software. If you don't define who your users are, your system quietly defines them for you.
