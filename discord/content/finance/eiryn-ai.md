---
description: "See how Eiryn Finance AI grounds trade analysis in live indicators, derivatives data, and verified news feeds instead of guessing numbers."
---

# How Eiryn Finance AI Works

**Eiryn** combines verified market calculations with live news and derivatives data. Instead of guessing numbers, Aserith calculates indicators (RSI, ATR, support/resistance, risk-to-reward, liquidation zones, and order book walls) first, and Eiryn interprets those verified results for you.

## What Eiryn Can See (and What It Cannot Do)

- **Live market picture:** Global crypto market cap, Bitcoin dominance, Fear & Greed Index, US Treasury yields (`2Y`, `10Y`, `30Y`), `EUR/USD`, top gainers/losers, perp funding and Open Interest, 15-minute whale flow, and chart structure.
- **Recent news wire:** Latest breaking headlines and macro releases, kept strictly separate from your instructions for safety.
- **Read-only by design:** Eiryn cannot place trades, connect to your wallet, or change your Discord server settings from the terminal.

## Eiryn Modes in the Terminal

| Mode | How to use it | What it gives you |
|---|---|---|
| **Desk Brief** | **Eiryn** tab -> **Refresh** | A quick overview of the current market mood (`risk-on`, `risk-off`, `mixed`, `cautious`), top movers, macro takeaways, and tickers to watch |
| **Event Explain** | Click **Explain** on any headline | Explains why a news headline matters in the context of current macro and perp positioning |
| **Trade Audit** | **Audit** button in Risk Calc | Reviews your Long/Short setup, entry, stop, target, R:R, funding, whale flow, and headline risk, returning **GO**, **CAUTION**, or **AVOID** with 3 reasons |
| **Chart Analyze** | **Analyze (Eiryn)** on AI View | Reads recent price action, key levels, volume profile, and derivatives flow, then draws an entry zone, invalidation, and targets directly on your chart |
| **Why Is It Moving (WYIM)** | Automatic on sharp 15m moves | When a liquid coin (`$5M+` daily volume) moves `3.5%+` in 15 minutes, Eiryn checks recent headlines and funding to explain the move |

## Interactive Cards & Calculators

When you chat with Eiryn in the Finance Desk, replies can include interactive cards:

- **Trade Setup card:** Entry, Stop, Target, R:R, and a 1-click **Copy to Risk Calc** button.
- **Metrics grid:** Compact snapshot of key market numbers.
- **Interactive calculator:** Sliders and inputs you can tweak live right inside the chat.
- **Quick actions:** One-click buttons to switch the chart symbol, filter the news wire, or prefill a price alert.

:::details What Eiryn checks behind the scenes

When you ask a question in the Finance Desk, Eiryn automatically pulls only the live checks needed:

- **Asset snapshot:** Spot price, 24h change, perp mark/oracle price, funding, Open Interest, 15m technicals, and whale flow.
- **Candle structure:** EMA 20/50, RSI 14, ATR 14, support/resistance, Volume Profile, Fair Value Gaps, and estimated liquidation zones.
- **Order book depth:** Spread, top-of-book bid/ask imbalance, and largest resting walls.
- **Macro & news:** Treasury yields, market dominance, Fear & Greed, recent WYIM moves, and keyword/ticker news search.
- **Market movers & DEX:** Top 24h gainers, losers, volume leaders, and trending on-chain pools.
- **Position sizing:** Exact unit size, dollar risk, reward, R:R multiple, and breakeven win rate.

Interactive Desk requests and background news summaries run in separate quotas so busy news days never slow down your chat with Eiryn.

:::
