---
description: "Size positions with the Aserith Finance risk calculator, log trades in your journal, and monitor perpetuals and top market movers."
---

# Risk Calculator, Trade Journal, Perps & Movers

## Risk Calculator & Trade Journal (`Risk` Tab)

Size your position in seconds by entering your account balance, risk percentage, Entry, Stop, and Target:

- **Automatic validation:** Long setups require `Stop < Entry < Target`; Short setups require `Target < Entry < Stop`. Invalid setups are caught before you log or audit them.
- **Live chart tracking:** Logged trades are saved in your browser, plotted on **AI View** (`ENTRY`, `SL`, `TP`), and automatically marked when price hits your target or stop.

:::details Risk Calculator formulas

$$\text{Risk (\$)} = \text{Balance} \times \frac{\text{Risk \%}}{100}, \quad \text{Units} = \frac{\text{Risk (\$)}}{|\text{Entry} - \text{Stop}|}$$
$$\text{Notional} = \text{Units} \times \text{Entry}, \quad \text{Effective Leverage} = \frac{\text{Notional}}{\text{Balance}}, \quad \text{R:R} = \frac{|\text{Target} - \text{Entry}|}{|\text{Entry} - \text{Stop}|}$$

:::

---

## Perpetuals & Whale Flow (`Perps` Tab)

Track live derivatives positioning across Hyperliquid, Binance, Bybit, and OKX:

- **Funding & Open Interest:** Live 8-hour and annualized funding rates alongside Open Interest shifts and DeFi protocol flows.
- **Whale divergence signals (15-minute window):**
  - **Absorption:** Price drops `0.5%` or more while whales net-buy `$100,000+`.
  - **Distribution:** Price rises `0.5%` or more while whales net-sell `$100,000+`.

---

## Movers, Sudden Moves & Watchlists (`Movers` & `Watch`)

- **Top Movers:** Top 5 24-hour gainers, losers, and volume leaders (filtered to coins with at least `$100,000` in daily volume).
- **Why Is It Moving (WYIM):** When a liquid coin (`$5M+` daily volume) moves `3.5%` or more within 15 minutes while you're viewing the terminal, Eiryn automatically checks recent headlines and funding to explain the move.
- **Personal Watchlists:** Track up to 5 custom DEX tokens and 5 custom stocks per user without affecting anyone else's watchlist.
