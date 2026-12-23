---
description: "Track 30+ live financial, macro, and crypto feeds grouped into deduplicated stories with automated market impact badges."
---

# News Wire, Story Grouping & Impact Badges

Aserith monitors 30+ official financial, regulatory, macro, and crypto feeds in real time, groups duplicate coverage into one story, and tags each headline by market impact so you don't drown in noise.

## Monitored Sources

| Category | Sources |
|---|---|
| **Central Banks** | Federal Reserve (Fed, NY Fed, Atlanta Fed, St. Louis Fed), ECB, Bank of England, Bank of Japan, Bank of Canada, RBA, BIS |
| **US Regulators & Macro** | SEC, US Treasury, BLS, BEA, EIA, CFTC, Federal Register, GovInfo |
| **Market & Crypto Wires** | GDELT global news, CNBC, CoinDesk, Cointelegraph, MarketWatch |
| **Protocol & Security** | Ethereum Blog, Bitcoin Optech, DeFiLlama, GitHub Releases, NIST, CISA |

## Impact Badges

- **Breaking:** Major market-moving news (such as emergency central bank actions, CPI/jobs surprises, major hacks, or stories picked up by many outlets at once).
- **High:** Important regulatory filings, notable macro releases, or multi-outlet stories tied to tracked tickers. High-impact headlines automatically get short AI summaries while you're viewing the terminal.
- **Standard:** Routine filings, minor updates, and single-outlet coverage.

## Duplicate Story Grouping

When multiple outlets report the same event, Aserith merges them into a single row and displays the highest-tier headline (prioritizing major wires like Reuters, Bloomberg, AP, WSJ, FT, CNBC, and CoinDesk) along with the outlet count.

## Live Financial TV

Open the **Live TV** drawer to watch live streams from **Bloomberg TV**, **Yahoo Finance**, **CNBC**, or your own custom YouTube live channel without leaving the terminal.

:::details How story grouping and impact scores are calculated

**Story clustering:**
1. Headlines are normalized (removing punctuation/filler words and matching `bitcoin -> btc`, `ethereum -> eth`, `solana -> sol`).
2. Two articles merge into one story if their word overlap is at least `35%`, or if they share both a ticker and a high-impact catalyst keyword.
3. A cluster is promoted to **Breaking** when covered by `5+` distinct outlets, or `2+` outlets with a high-impact catalyst from a reputable source.

**Impact score (`0` to `100`):**
$$\text{Score} = \text{clamp}\big(35 + B_{\text{source}} + B_{\text{sec}} + B_{\text{catalysts}} + B_{\text{ticker}} + B_{\text{cluster}},\ 0,\ 100\big)$$

- **Thresholds:** `80+` = Breaking, `60+` = High, below `60` = Standard.
- **Source boost:** Central banks `+20`, CISA security `+18`, US macro agencies `+15`, fast market wires `+12`.
- **SEC filings:** Routine insider Form 4 filings are capped at `20`. Material 8-K filings add `+22` (plus `+15` for major corporate/security items). ETF and major ownership filings (`19B-4`, `S-1`, `13D`) add `+28`.
- **Catalyst keywords:** High-impact terms (`FOMC`, `emergency`, `interest rate`, `bankrupt`, `hack`, `exploit`, `CPI`, `ETF`, `halt`, `tariff`, etc.) add `+16` to `+30` (up to 4 matches).
- **Ticker & coverage:** Matching a tracked ticker adds `+12`; each additional outlet covering the story adds `+10` (up to `+25`).

:::
