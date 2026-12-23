---
description: "Design custom PNG welcome, farewell, rank, and profile cards up to 2000x2000 pixels and 60 layers in Aserith Canvas Studio."
---

# Custom Canvas Cards

Design custom PNG welcome, farewell, rank, and profile cards (up to **2000x2000** pixels and **60 layers**) directly in **Dashboard → Canvas Templates** (`/dashboard/<id>/canvas`) and **Canvas Studio** (`/dashboard/<id>/canvas/studio`). Access follows the **Greetings** and **Leveling** [permissions](/docs/reference/permissions).

![Custom Canvas Studio editor](/images/feature_custom_canvas.webm)

## Templates, Slots & Media

- **Ready-made defaults:** Built-in *Welcome*, *Farewell*, *Rank*, and *Profile* templates work out of the box and can be cloned or customized.
- **4 card slots:** Assign templates to **Welcome**, **Farewell**, **Rank** ([`/rank`](/docs/reference/commands)), or **Profile** ([`/profile`](/docs/reference/commands)).
- **Templates & fonts:** Save up to **50 custom templates** and upload up to **20 custom fonts** (25 MB total) alongside 4 built-in fonts (`Cormorant Garamond`, `Inter`, `Alvina`, `Darling Coffee`).
- **Server Media Library (`/dashboard/<id>/storage`):** Upload images (PNG, JPEG, WebP, GIF) or save reusable external image links (which use zero storage quota) and insert them right inside Canvas Studio. See [Plans & Limits](/docs/admin/plans#server-media-storage-downgrades).
- **Live Preview:** Preview the exact rendered PNG with sample member data, frosted glass, XP bars, and Discord avatar decorations as you design.

## Visual Editor Tools

- **1-click UI blocks:** Drop shapes, frosted glass panels, dividers, or ready-made widgets (**Sidebar Panel**, **Stat Tile**, **Rank Pill**, **Level Pill**, **XP Widget**, **Header Bar**, **Avatar Halo**, **Brand Pill**).
- **Precision controls:** Drag to resize (`Shift` locks proportions), rotate (`Shift` snaps every 15 degrees), multi-select layers, nudge with arrow keys, duplicate, align, and distribute evenly.
- **Built-in art:** Includes bundled space backgrounds and the Aserith mark.

## Server Defaults & Personal Cards (`/me/canvas`)

Members can also design their own **Rank** and **Profile** cards at `/me/canvas`. When someone runs `/rank` or `/profile`, Aserith picks the card in this order:

1. **Member's personal card** (if **Allow personal member overrides** is enabled in `/dashboard/<id>/canvas`, on by default).
2. **Server default card** from `/dashboard/<id>/canvas`.
3. **Built-in default card** if neither is configured.

:::details Layer types & dynamic variables reference

| Layer | What it renders |
|---|---|
| **Background** | Solid color, gradient, or image with optional blur and tint |
| **Shape & Frosted Glass** | Rectangle, pill, circle, ellipse, triangle, diamond, star, or hexagon with solid/gradient fills, frosted glass blur (up to 24px, max 8 glass panels), borders, and shadows |
| **Line / Divider** | Solid, dashed, or dotted lines with flat or rounded caps |
| **Avatar** | Circle, rounded, or square crop with border, halo glow, and Discord avatar decorations |
| **Text** | Dynamic `{variable}` autocomplete, alignment, automatic text truncation, uppercase/lowercase styling, bold weight, letter spacing, shadows, gradients, and custom fonts |
| **Progress Bar / Ring** | Linear bar or circular ring filled smoothly from current and required XP |
| **Image** | Custom badges, logos, or decorative graphics (up to 5 MB / 4096px) |

**Available variables:** `{username}`, `{user.name}`, `{user.displayname}`, `{user.mention}`, `{server.name}`, `{guildName}`, `{membercount}`, `{rank}`, `{level}`, `{xp.current}`, `{xp.required}`, `{xp.total}`, `{progress}`, `{balance}`, `{currency}`, `{messages}`, `{voice.time}`, `{last_daily}`, `{joined}`.

:::
