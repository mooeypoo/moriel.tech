---
title: DDDnD
fullTitle: "DDDnD: Domain-Driven Design n' Dragons"
tagline: A satirical strategy card game about software architecture under pressure.
group: games
status: live
url: https://dddnd.app
added: "2024-06-05"
themes: [architecture]
license: GPL-3.0
links:
  - { label: Source code, url: https://github.com/mooeypoo/DDDnD, kind: source }
  - { label: Player help and design docs, url: https://mooeypoo.github.io/DDDnD/, kind: docs }
  - { label: Community packs, url: https://github.com/mooeypoo/DDDnD-packs, kind: other }
  - { label: Why I built it, url: https://blog.moriel.tech/posts/ddddnd-intro, kind: post }
  - { label: How it turned out to be a mirror, url: https://blog.moriel.tech/posts/dddnd-mirror, kind: post }
related:
  - { type: talk, ref: evolving-wikipedia }
cover: /img/dddnd.webp
coverAlt: 'DDDnD title card: a gold castle emblem and the words "Sit at the war table"'
promo:
  button: Play DDDnD
  action: Play DDDnD free
  color: "#ffc83d"
  pitch: >-
    Sit at the war table with a hand of architecture cards. Ship the quick fix. Accept the debt
    amnesty. Then meet the consequences.
  art: [/img/rogue-happy.webp, /img/wizard-concerned.webp, /img/paladin-angry.webp]
  popup:
    title: Stakeholder Ping
    text: Your CTO looks concerned. Try my game, DDDnD.
    icon: /img/wizard-concerned.webp
  popupEras:
    - { era: "1989", title: BBS Quest, text: "MODEM READY. Try my game, DDDnD, to defend delivery." }
    - { era: "1992", title: SYSOP Notice, text: "Stakeholders are restless. My game, DDDnD, is open." }
    - { era: "1997", title: Under Construction, text: "While the web blinks, try my game DDDnD." }
    - { era: "2000", title: Quest Portal, text: "Patch, refactor, and survive stakeholder chaos in DDDnD." }
    - { era: "future", title: Neural Alert, text: "Consciousness Chip requests my game: DDDnD." }
---

## What it is

The dungeon is a living software system. The monsters are technical debt, organizational chaos, and a clock that does not care about your roadmap. You join the council as the systems architect and try to leave the system stronger than you found it, before the last turn.

It's a satire, and it's also a full game: five adventures, two tutorials, and classes like Boundary Mage, Stakeholder Bard and Legacy Ranger.

## How it plays

You hold a hand of six architecture cards. Each turn, you play one, or you spend the turn swapping a card you don't want.

Every card trades something away. **Ship Quick Fix** helps you deliver now and makes the system harder to maintain. **Accept Technical Debt Amnesty** lifts morale, and the debt keeps piling up anyway. Yesterday's shortcut can come back as today's crisis.

Around the table sit your stakeholders, each with their own agenda. None of them are wrong. All of them are problems.

There's no single correct path. At the end, you find out how well you did and what kind of architect you became.

## Why I built it

I've thought of software development as an adventure for a long time. You make decisions without all the information, you balance people with legitimate but incompatible goals, and the consequences show up three sprints later wearing a different name. For years I wondered: what if you could play that?

The seed was planted in a conversation with [Kate Chapman](https://untanglingsystems.io) and [Diana Montalion](https://montalion.com/) at DDD Europe 2024.

I wanted something lighthearted. I didn't expect it to be instructive. But when you model a software team honestly, even for laughs, you end up with less parody and more simulation.

## Built like the thing it teases

The joke is Domain-Driven Design, and so is the code. The rules know nothing about the screen, and the cards are plain files that anyone can read. The same setup and the same choices always give the same run, which is how I check that the game is fair.

You can also write your own adventures, as [community packs](https://github.com/mooeypoo/DDDnD-packs).
