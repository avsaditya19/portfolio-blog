---
title: 'Directory (Giftly): Wishlists, Milestones & Recommendations'
description: 'Social graph for gifting, milestones, spoiler-shielded wishlists, and personal recommendations built with F#, SQLite, and React.'
publishDate: '2026-12-17'
isFeatured: true
---

A personal social directory for gifting, milestones, and honest word-of-mouth recommendations, built to connect alongside Envelope and RSVP.

Live at [directory.aditya19.dev](https://directory.aditya19.dev) · Source on [GitHub](https://github.com/avsaditya19/giftly).

## Highlights

- **Mutual friend graph**: Sign up with a `@handle`, connect mutually with friends, and discover second-degree connections ranked by shared mutual friends.
- **Unified profile links (`/u/:handle`)**: Surface your Envelope delayed-letter link, RSVP hosted events, and RSVP responses directly on your profile.
- **Milestones & reminders**: Track birthdays, anniversaries, graduations, and custom dates with yearly recurrence and `.ics` calendar export.
- **Wishlists & Spoiler Shield (`/w/:id`)**: Import items from product URLs or multi-line lists while allowing friends to secretly claim gifts without spoiling the surprise.
- **Personal recommendations**: Recommend books, movies, series, music, gifts, places, or double-opt-in introductions, publicly or anonymously, and save items directly to a wishlist.

## Stack

- **Backend**: F# + ASP.NET Core Minimal APIs (.NET 10), SQLite
- **Frontend**: React, TypeScript, Vite
- **Deployment**: Docker, Cloudflare Tunnel, OCI
