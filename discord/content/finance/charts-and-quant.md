---
description: "Switch between TradingView charts and Aserith AI View with automatic support, resistance, liquidity zones, order book, and indicators."
---

# Charts, Order Book & Indicators

Switch between **TV** (the standard TradingView chart) and **AI View** (a fast chart with automatic support/resistance, liquidity zones, and Eiryn trade setups).

![Aserith Finance AI View with Quant Overlays and Eiryn Setup](/images/finance_ai_view.jpg)

## Color & Line Legend

| Color | Style | Labels | Meaning |
|---|---|---|---|
| **Green** | Dashed / Dotted / Solid | `SUP 1/2`, `Bull FVG`, `BID WALL`, `TARGET`, `EIRYN TP1/TP2`, `SWEEP` / `BULL DIV` | Support, bullish gap, large buy wall, take-profit targets, and bullish signals |
| **Red / Rose** | Dashed / Dotted / Solid | `RES 1/2`, `Bear FVG`, `ASK WALL`, `STOP`, `EIRYN INVAL` | Resistance, bearish gap, large sell wall, stop loss, and invalidation level |
| **Amber** | Solid / Dotted / Dashed | `EMA 20`, `POC`, `VAH` / `VAL`, `ALERT >/<`, `NEWS` pin | 20-period EMA, highest-volume price zone (70% Value Area), active alerts, and news pins |
| **Sky Blue** | Solid / Pin | `EMA 50`, `Whale` pin | 50-period EMA and large whale flow pins |
| **Purple** | Dotted / Histogram | `25x S-LIQ`, `50x S-LIQ`, `OI` | Estimated short liquidation zones above recent highs and Open Interest |
| **Orange** | Dotted | `25x L-LIQ`, `50x L-LIQ` | Estimated long liquidation zones below recent lows |
| **Champagne** | Solid / Dotted | `EIRYN ENTRY`, key levels, `WYIM` pin | Eiryn entry zone, key AI levels, and sudden 15-minute move pins |
| **Light Gray** | Solid | `LONG ENTRY` / `SHORT ENTRY` | Your logged Risk Journal entry price |

## Market Coverage

- **Crypto Perps:** Live candles, order book depth, and trades from Hyperliquid.
- **Spot & On-Chain Tokens:** Automatic fallback across major exchanges (Binance, Bybit, MEXC, Gate) and on-chain DEX pools.
- **US Stocks & ETFs:** Live intraday and daily candles (`5m`, `15m`, `1h`, `4h`).

## Order Book & Quick Chart Actions

- **Grouped trade tape:** Rapid same-side fills within 1 second are merged into a single clean row using their volume-weighted average price.
- **Click-to-plan:** Click any price on **AI View** to set Entry, Stop, Target, or create an instant alert. On the Order Book: **Click** = Entry, **Shift+Click** = Stop, **Alt+Click** = Target.

:::details Quant indicator formulas (for advanced traders)

All overlays are calculated automatically from live candles and order-book depth:

- **EMA 20 & EMA 50:**
  $$k = \frac{2}{N + 1}, \quad \text{EMA}_i = C_i \cdot k + \text{EMA}_{i-1} \cdot (1 - k)$$
- **RSI 14 (Wilder):**
  $$\text{RS}_i = \frac{\text{AvgGain}_{14}}{\text{AvgLoss}_{14}}, \quad \text{RSI}_i = 100 - \frac{100}{1 + \text{RS}_i}$$
- **Auto Support & Resistance:** Finds local 7-bar swing highs and lows, clusters pivots within `0.4%`, and displays the top 2 supports below price and top 2 resistances above price by touch count.
- **Volume Profile (`POC`, `VAH`, `VAL`):** Splits the visible price range into 24 buckets using typical price $(H + L + C) / 3$. `POC` marks the highest-volume bucket; `VAH` and `VAL` expand outward until at least `70%` of total volume is covered.
- **Fair Value Gaps (`FVG`):** Flags 3-candle price imbalances of at least `0.1%` that have not yet been filled (keeps the 3 most recent).
- **Estimated Liquidation Zones:** Projects `50x` (`±2%`) and `25x` (`±4%`) zones from the 60-bar swing high and low when within `15%` of current price.
- **Liquidity Sweeps & Bullish Divergence:** Marks wick sweeps that close back inside the prior 10-bar range and lower-low price moves where RSI makes a higher low (`+4` points, RSI `<= 42`).
- **Resting Order Book Walls:** Flags the top 2 bid walls and top 2 ask walls where resting notional is at least `$50,000` and `1.6x` the average level size.
- **Perp Basis (bps):**
  $$\text{Basis (bps)} = \text{round}\left(\frac{P_{\text{perp}} - P_{\text{spot}}}{P_{\text{spot}}} \times 10{,}000,\ 1\right)$$

:::
