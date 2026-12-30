# SHAMBHALA FX

3D Algorithmic Trading & Market Intelligence landing page built with **Three.js 0.188** WebGL, zero build step, and institutional dark fintech UI/UX guidelines.

## Features
- **Interactive 3D Hero Scene** (`scene3d.js`) — glowing 3D holographic candlestick arc, liquidity wireframe terrain, orbiting quant data nodes, mouse/touch parallax, responsive mobile DPR, and WebGL fallback.
- **Live Market Matrix** (`app.js`) — simulated NIFTY 50, BANK NIFTY, BTC/USD, ETH/USD, XAU/USD, and NASDAQ 100 feed with category filters and live SVG sparklines.
- **Risk & R:R Position Size Calculator** — INR (`₹`) and USD (`$`) toggle with instant quantity, max risk, target profit, and risk-reward visual ratio.
- **Execution Infrastructure Bento Grid** — AI regime engine, signal routing, risk circuit breaker, and 3D topology cards.

## Local Preview
```bash
python3 -m http.server 8090
```
Open `http://127.0.0.1:8090` in any modern browser.

## Files
- `index.html` — Layout & semantic sections
- `styles.css` — Dark obsidian, gold, emerald, and crimson fintech theme
- `scene3d.js` — Three.js 0.188 WebGL 3D hero scene
- `app.js` — Simulated ticks, sparklines, filters, calculator, and scroll counters
