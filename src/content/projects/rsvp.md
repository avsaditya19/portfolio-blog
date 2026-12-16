---
title: 'rsvp — Zero-Friction Event Invitations'
description: 'Self-hosted event coordination platform with F#, SQLite, Vue 3, SignalR ephemeral chat, and Telegram notifications.'
publishDate: '2026-12-16'
isFeatured: true
---

A self-hosted, account-free event invitation and RSVP web app built to replace disposable WhatsApp groups for small gatherings, listening sessions, and meetups.

Live at [rsvp.aditya19.dev](https://rsvp.aditya19.dev).

## Highlights

- **Zero accounts**: Hosts manage events via private admin links; guests edit RSVPs with personal secret tokens.
- **Privacy-aware check-in**: Guests can unlock social links (GitHub, LinkedIn, X, Instagram, Spotify) only after being physically checked in by the host.
- **Live ETA & Telegram bot alerts**: Guests share live departure/arrival updates that notify hosts via Telegram.
- **Ephemeral event chat**: Real-time SignalR group chat tied directly to each event's RSVP tokens.

## Stack

- **Backend**: F# + ASP.NET Core Minimal APIs (.NET 10), SignalR, SQLite
- **Frontend**: Vue 3, TypeScript, Vite
- **Deployment**: Docker, Caddy (automatic HTTPS), OCI
