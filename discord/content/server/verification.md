---
description: "Block raids, spam bots, and ban-evading alt accounts with free Discord member verification that avoids false flags on shared Wi-Fi."
---

# Member Verification & Anti-Alt Gate

Protect your server against raids, spam bots, and ban-evading alts without locking out real people on shared Wi-Fi.

:::tip 100% Free for Every Server
Member Verification and Anti-Alt Protection are completely free on every plan. Open `/dashboard/<id>/verification` to get started.
:::

## Quick Setup (Recommended)

The fastest way to set up verification is the built-in **Setup Wizard** in `/dashboard/<id>/verification`:

:::steps
1. Click **Run Setup Wizard**.
2. Choose **Strict Lock** (recommended: hides channels from `@everyone` until verified) or **Quarantine Role** (assigns `@Unverified` on join and removes it after verification).
3. Review the **Dry-Run Preview** to inspect every role and channel change before anything runs.
4. Click **Apply** to configure roles, lock channels, and publish the **Verify** button in `#verify`.
:::

:::discord Server Verification
Welcome! Click **Verify** below to unlock the server.

`[ Verify ]`
:::

## Try It: Live Verification Simulator

:::demo verification
:::

## Challenge Modes

Pick a single mode, or use **Adaptive Step-Up** so normal accounts get a 1-click button while suspicious or new accounts automatically step up to a stronger check:

- **One-Click Button:** Instant verification inside Discord.
- **Rules Acceptance:** Shows your server rules with an **I Agree** button.
- **Math Modal:** Quick arithmetic check inside Discord.
- **Secret Phrase Modal:** Members find a hidden phrase inside your rules and enter it.
- **Image Captcha:** Visual distorted-text captcha generated directly inside Discord.
- **Web Anti-Alt Gate (`/verify`):** Human check plus privacy-first anti-alt and network screening.
- **Manual Approval:** Holds every new join in your moderator review queue.
- **Adaptive Step-Up:** Easy check for clean accounts; harder check for brand-new accounts, default avatars, blocked username patterns, or during a Raid Surge.

## Privacy & Shared Wi-Fi Protection

We built the Web Anti-Alt Gate so admins get strong raid protection without turning your server into a surveillance database:

- **Zero raw storage:** Raw IP addresses and browser details are converted into one-way cryptographic hashes in memory and immediately discarded. Even a database copy cannot recover anyone's IP or browser fingerprint.
- **Automatic expiry:** Hashes auto-delete after your server's retention window (7 to 365 days, default 90), and admins can purge all stored hashes in one click.
- **Shared Wi-Fi is safe by default:** Students on campus, cafes, offices, and families often share an IP address. Aserith separates **shared networks** from **shared devices**, so people on the same Wi-Fi are allowed through and quietly noted for mods instead of being auto-banned.

| Signal | What it means | Default Action |
|---|---|---|
| **Shared Network** | Same IP or local network, different device | **Allow + Note in Mod Log** (safe for dorms, families, and offices) |
| **Same Device** | Same browser/device matches another account in this server | **Hold for Mod Review** |
| **Confirmed Alt** | Same device **and** same network as another account | **Hold for Mod Review** (configurable up to Block, Kick, or Ban) |
| **Ban Evasion** | Matches a device previously banned in this server | **Hold for Mod Review** (or auto-block/ban) |
| **VPN / Tor / Datacenter** | Joined from a known proxy, Tor exit node, or hosting server | Configurable per network type |

## Raid Surge & Review Queue

- **Raid Surge Protection:** Detects sudden join spikes (for example, 10+ joins in 30 seconds) and automatically escalates to Web Gate, holds all joins for review, pauses verification, or pings a staff role.
- **Live Review Queue:** Moderators can **Approve**, **Approve & Allow Pair** (great for siblings/roommates sharing a PC), **Deny**, **Kick**, or **Ban** straight from the Discord mod-log buttons or `/dashboard/<id>/verification`.

:::details Manual Discord permission setup (without the Wizard)

If you prefer setting up permissions yourself instead of using the Setup Wizard:

**Option A: Strict Lock (Recommended)**
1. Put Aserith's role **above** your `@Verified` role in Server Settings -> Roles.
2. Turn **OFF** `View Channels` on `@everyone` in Server Settings -> Roles.
3. Turn **ON** `View Channels` on `@Verified`.
4. In `#verify`, set `@everyone` to `View Channel: Allow`, `Read Message History: Allow`, `Send Messages: Deny`, and set `@Verified` to `View Channel: Deny`.
5. Select `#verify` and `@Verified` in `/dashboard/<id>/verification` and click **Publish Panel**.

**Option B: Quarantine Role (For servers with complex existing permissions)**
1. Create an `@Unverified` role below Aserith's role.
2. Deny `View Channel` for `@Unverified` on every channel except `#verify`.
3. Select `@Unverified`, `@Verified`, and `#verify` in `/dashboard/<id>/verification`. Aserith automatically assigns `@Unverified` on join and swaps it for `@Verified` once passed.

:::

:::details Technical details: how `/verify` links and hashes work

- **One-time signed links:** Clicking **Verify** in Discord generates a single-use, 15-minute signed link tied to your server and Discord account so links cannot be replayed.
- **Signals checked in memory:** Cloudflare human verification, basic browser traits (timezone, language, screen size, hardware/graphics info, and a small canvas signature excluded from fuzzy matching so privacy browsers still work), a local browser token to spot rapid account switching, and network class (`residential`, `vpn`, `tor`, `datacenter`) plus `/24` or `/48` subnet and optional 2-letter country code.
- **Server-scoped hashing:** Every signal is hashed per server with one-way HMAC-SHA256 before saving, so hashes cannot be correlated across different servers unless a server explicitly opts into the **Shared Raid Network** (which only shares anonymized global device hashes of banned raiders).

:::
