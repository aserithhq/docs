---
description: "Play music in Discord with Aserith Player: Spotify playlists up to 1,000 tracks, instant search autocomplete, SoundCloud fallback, and Web DJ."
---

# Playing Music in Discord

**Aserith Player** plays tracks from text searches, Spotify tracks/albums/playlists/artists (up to **1,000 tracks** per queue), and direct audio links, with automatic SoundCloud fallback when a primary stream is unavailable.

![Music player and playlists](/images/feature_playlist.png)

## How Track Loading Works

- **Fast Search & Autocomplete:** [`/play`](/docs/reference/commands) autocomplete searches Aserith's music catalog for instant typeahead suggestions and chart quick-picks.
- **Just-In-Time (JIT) Playlist Loading:** Importing large Spotify playlists or albums (up to 1,000 tracks) starts playback in under a second and resolves audio streams just before each track plays.
- **Resilience:** Stuck tracks auto-skip, primary stream failures fall back to SoundCloud automatically, and temporary audio node drops recover within a 30-second resumption window instead of immediately clearing your queue.

## Essential Commands

| Action | Command | Notes |
|---|---|---|
| Play / Enqueue | [`/play`](/docs/reference/commands) | Instant autocomplete, chart quick-picks, Spotify links, SoundCloud fallback |
| View Queue / Now Playing | [`/queue`](/docs/reference/commands), [`/nowplaying`](/docs/reference/commands) | Shows current track, progress, and upcoming queue |
| Playback Controls | [`/pause`](/docs/reference/commands), [`/skip`](/docs/reference/commands), [`/stop`](/docs/reference/commands), [`/leave`](/docs/reference/commands) | `/stop` cancels pending loads, clears queue, and stays in voice |
| Queue, Seek & Transitions | [`/jump`](/docs/reference/commands), [`/seek`](/docs/reference/commands), [`/crossfade`](/docs/reference/commands), [`/loop`](/docs/reference/commands), [`/shuffle`](/docs/reference/commands), [`/volume`](/docs/reference/commands) | Seek accepts `mm:ss`, seconds, or `hh:mm:ss`; Loop: `off`, `track`, `queue`; Crossfade: `1-12s`; Volume: `0-1000` in Discord (`0-200` on Web DJ) |
| All-in-One Panel | [`/music`](/docs/reference/commands) | Tabs: `control`, `playlists`, `effects`, `player` |

## Dedicated Player Channel

Set up in [`/music`](/docs/reference/commands) (`player`) or **Dashboard → Voice & Music → Music Settings** (`/dashboard/<id>/music/settings`):

- **Create or Attach:** Create a dedicated player channel or bind Aserith's persistent player card to an existing text channel.
- **Typed Requests:** When enabled, any message typed in the player channel is queued as a song search or URL and automatically cleaned up in batches.
- **Self-Check & Repair:** The dashboard checks channel health (`ready`, `missing_panel`, `missing_channel`, `missing_permissions`) and offers a one-click **Repair** action.

## DJ Role & Safeguards

- **Voice Co-Presence:** Changing playback or the queue requires you to be in the **same voice channel** as Aserith. Read-only views (`/queue`, `/nowplaying`, `/lyrics`) work from anywhere.
- **DJ Role:** Restrict playback controls to a chosen role, or leave empty so anyone in the voice channel can control playback. Server owners and `Administrator` always bypass the DJ role check.
- **Cooldowns:** Configurable per-user (`1-60s`), per-server (`1-10s`), control (`1-10s`), and player-channel slowmode (`0-21,600s`).
- **Abuse Tripwire:** **5 cooldown violations within 30 seconds** applies a **1-minute** playback block (escalating to **5 minutes** if triggered again within 10 minutes). Viewing the queue stays open.
- **Voice Recordings:** Music cannot start while a [voice recording](/docs/server/engagement/recordings) is active in the server, and a recording cannot start while music is playing.
