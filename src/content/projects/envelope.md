---
title: 'Envelope: Delayed Vintage Letters'
description: 'Time-locked, end-to-end encrypted delayed letters and keepsakes sealed until their delivery moment arrives.'
publishDate: '2026-12-17'
isFeatured: true
---

A link-first delayed letter and keepsake app inspired by the warmth of *Slowly*: compose on aged yellow parchment, pick a stamp and wax seal, set a future delivery moment, and share the link anywhere.

Live at [envelope.aditya19.dev](https://envelope.aditya19.dev) · Source on [GitHub](https://github.com/avsaditya19/envelope).

## Highlights

- **Browser-side encryption**: Letters and optional enclosed links are encrypted in the browser with `AES-256-GCM`; the decryption key lives in the URL `#k=` fragment, which browsers never send to the server.
- **Timezone-aware time lock**: Senders pick the unlock moment in any timezone, the server enforces the UTC unlock timestamp, and recipients see a live countdown in their own local timezone.
- **Vintage stationery & stamps**: Aged yellow parchment, illustrated or custom uploaded postage stamps, wax seals, printable QR codes, and `.ics` calendar reminders.
- **Self-destruct & memory lock**: Supports *Keepsake*, *Fade after 24h*, and *Burn after reading* with an optional `PBKDF2-SHA256` passphrase check so wrong guesses never erase a letter.
- **Sender controls**: One-time management links (`/m/:id#t=...`) and a browser-local Outbox let senders inspect status or recall an unopened letter.

## Stack

- **Backend**: F# + ASP.NET Core Minimal APIs (.NET 11), SQLite
- **Frontend**: Vue 3, TypeScript, Vite, Web Crypto API
- **Deployment**: Docker, Cloudflare Tunnel, OCI
