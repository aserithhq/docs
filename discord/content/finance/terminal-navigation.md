---
description: "Navigate Aserith Finance across personal and server alert contexts, the CMD> keyboard console, and mobile-friendly layouts."
---

# Terminal Navigation, `CMD>` Console & Mobile

## Context Switcher (`ME` vs Server)

The dropdown at the top left switches your alert and feed context:

- **`ME (PERSONAL)`:** Creates and manages your personal DM price/signal alerts (`?tab=alerts`).
- **Server context:** Appears for servers where you have permission to manage the **Finance** module. Unlocks the `Subs` tab for Discord channel news subscriptions and server-wide price alerts.

## `CMD>` Command Console

Press `/` anywhere outside an input to focus `CMD>`, or click `?` inside the bar (or type `HELP` / `?`) to open the command list:

| Command | Example | What it does |
|---|---|---|
| **Ticker / Symbol** | `BTC`, `NVDA`, `NASDAQ:TSLA` | Switches the active asset across the Chart, Order Book, Risk Calculator, and Wire filter |
| **Instant Price Alert** | `ALERT BTC > 100000`, `ALERT ETH < 3000` | Creates a personal or server price alert (`>` crosses above, `<` crosses below) |
| **Wire Filter** | `ALL`, `FED`, `SEC`, `GDELT`, `MACRO` | Filters the Live Wire by source/category and opens the right column |
| **Toggle Live TV** | `TV` | Shows or hides the Live Financial Television drawer |
| **Toggle Movers** | `MOVERS` | Shows or hides the Market Movers & DEX drawer |
| **Toggle Console** | `LOG` or `CONSOLE` | Shows or hides the bottom live activity console |
| **Command Help** | `HELP` or `?` | Opens the interactive command reference |

## Symbol Switcher, Grids & Layout

- **Active Symbol Bar:** Shows the active symbol (`BINANCE:BTCUSDT`), lets you type to search presets/perps/cached snapshots, and displays live mark price, 8h funding rate, 15m whale net delta, and a 1-click `+ Alert` button.
- **Grid Modes (`1x1`, `2x1`, `2x2`):** Splits the chart area into 1, 2, or 4 charts. Secondary panes in `2x1` and `2x2` track `BTC`/`ETH`, `NVDA`, and `SPY`.
- **Desk Presets (`perps`, `macro`, `dex`, `news`):** One-click layouts that open the matching Left Desk tab and panels.
- **Saved Layout:** Column widths, split sizes, open drawers, active symbol, and watchlist are saved automatically in your browser.
- **Ticker Tape:** Smoothly scrolls live macro and market quotes (`PAUSE` / `SCROLL` toggle), pausing automatically when you hover or switch tabs.

## Mobile & Foldable Layout

On smaller screens and phones, the terminal switches to a 4-tab bottom bar while keeping a compact **AI View** mini-chart visible above non-chart tabs:

- **Chart + Book:** Full-height chart view with the Order Book and Market Trades scrollable underneath.
- **Desk:** Access `Alerts`, `Subs`, `Perps`, `Watch`, `Risk`, `Cal`, and `Eiryn`.
- **Movers:** CoinXview Gainers, Losers, Volume Leaders, 15m Anomalies, and DEX Pools.
- **Wire:** Live News Stream, Poller Status Matrix, and Live TV.

Click `? Tour` in the top bar on desktop or mobile to walk through each section interactively.
