---
description: "Configure smooth 1 to 12 second crossfade transitions, automix autoplay queues, and live synced lyrics for Discord voice music."
---

# Crossfade, Autoplay & Lyrics

## Crossfade & Automix

Blend transitions smoothly between consecutive tracks using [`/crossfade`](/docs/reference/commands) or the [Web DJ](/docs/music/web-dj) at `/music`:

- **Duration:** `1` to `12` seconds, adjustable by command or slider.
- **Live Queue Sync:** Aserith reserves the next queued track with the audio engine and automatically updates or clears the reservation if you add, reorder, shuffle, skip, or stop playback.
- **Automix:** Smoothly transitions compatible tracks when enabled on the player. If crossfade is unavailable on an audio node, playback falls back cleanly to standard transitions.

## Autoplay

Keep music playing automatically after the queue finishes with [`/autoplay`](/docs/reference/commands) or the Web DJ toggle:

| Mode | How it picks tracks |
|---|---|
| `ai` | Curates related tracks from up to your last **30 played tracks** using the server's background AI allowance, verified against the Spotify catalog with instant Spotify Radio fallback |
| `spotify` | Refills directly from Spotify recommendations |

## Synced Lyrics

Run [`/lyrics`](/docs/reference/commands) (for the active track or any search query) or open the **Lyrics Stage** tab in `/music`:

- **Live Sliding Window:** Displays a public, live-updating card with a **3,800-character sliding window** centered on the active line.
- **Syllable & Line Timing:** Parses word/syllable-level synced lyrics when available and adapts Discord edit pacing to stay within Discord rate limits.

## Audio Effects

Open [`/music`](/docs/reference/commands) → **Effects** while in the same voice channel as Aserith:

| Category | Effects |
|---|---|
| **Tone** | Bass boost (`0-300`), Low pass (`0-900`), Subwoofer |
| **Spatial** | 8D (`off`, `light`, `moderate`, `heavy`), Karaoke, Chorus |
| **Time & Pitch** | Nightcore, Vaporwave, Speed (`0.2-2.0x`), Pitch (`0.2-3.0x`), Rate (`0.2-3.0x`) |
| **Modulation** | Vibrato, Phaser, Wah-wah |
| **Distortion** | Distort, Glitch, Bitcrusher |

![Synced lyrics and music effects](/images/feature_lyrics_music.webm)
