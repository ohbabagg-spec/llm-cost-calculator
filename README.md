# LLM Cost Calculator

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-blue)](#quickstart)
[![GitHub Pages Ready](https://img.shields.io/badge/GitHub%20Pages-ready-brightgreen)](#quickstart)

An interactive, **zero-dependency browser calculator** to estimate and compare monthly LLM API costs across model tiers, input/output token volumes, prompt caching discounts, and batch API savings.

> Note: Editable pricing presets let you plug in current rates for OpenAI, Anthropic, Google Gemini, Groq, DeepSeek, or your own custom self-hosted GPU costs — no API keys or backend required.

---

## Features

- **Side-by-side model comparison** with live horizontal cost bars sorted lowest → highest.
- **Prompt caching & batch discount sliders** to model real production optimizations.
- **Multi-turn agent multiplier** for estimating loops, RAG chunks, and tool calls per request.
- **Custom model entry** — add any new model or internal endpoint pricing in seconds.
- **One-click CSV export** for FinOps decks and architecture reviews.
- **100% client-side** — opens offline directly from `index.html`.

---

## Quickstart

1. Open `index.html` in any browser (or enable **Settings → Pages** → `main` / `(root)`).
2. Adjust daily requests, average input/output tokens, agent steps, and cache hit rate.
3. Compare monthly and annual spend instantly or export the breakdown to CSV.

## Files

- `index.html` — Interactive calculator interface
- `styles.css` — Clean responsive dark-mode UI
- `app.js` — Pricing engine, custom model manager, bar chart renderer, and CSV export
- `LICENSE` — MIT License

## License

Released under the [MIT License](LICENSE).
