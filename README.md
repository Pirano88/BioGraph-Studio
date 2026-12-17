# BioGraph Studio

A clean, single-file scientific graphing and statistics studio that runs **100% locally in your browser** with zero external dependencies, zero servers, and zero subscription fees.

## Use It Two Ways

1. **Online + Automatic Offline App (GitHub Pages PWA):**
   Open `https://pirano88.github.io/BioGraph-Studio/` in Chrome or Edge. On first visit, the built-in Service Worker caches the entire app locally, and you can click **Install app** in the address bar to pin it to your desktop/taskbar. Once cached, it works completely offline and auto-updates whenever you reconnect.
2. **Standalone Local File (Zero Internet Required):**
   Download `index.html` (or `git clone` / `git pull` this repo) and double-click `index.html` in any modern browser. Everything runs offline inside that single file.

> **Privacy:** All pasted datasets, statistics, and exported figures stay strictly inside your browser's local memory. Nothing is transmitted to GitHub or any external server.

## Key Features

- **Scientific Plot Types:** Bar + individual dots (linear and true log10 with superscript `10^n` ticks), Box + dots, Violin + dots, Horizontal ranked bar screens with dual threshold lines, 100% Stacked bars, Paired before/after slope plots, Grouped 2-way bars, and XY scatter with Linear Regression (95% CI) or 4PL Sigmoid Dose-Response (EC50/IC50).
- **Built-in Statistical Engine + Smart Advisor:** Unpaired Student's t-test, Welch's t-test, Paired t-test, Mann-Whitney U, Wilcoxon signed-rank, One-Way ANOVA (Tukey HSD or Holm-Sidak vs Control), Welch's ANOVA, Kruskal-Wallis + Dunn's post-hoc, grouped within-category Holm-Sidak tests, and optional **Test on Log10 values** for titres and log-normal assays.
- **Auto-Stacked Significance Brackets:** Automatic interval packing keeps `*`, `**`, `***`, `****`, or exact `p`-value brackets cleanly stacked with zero overlaps. Toggle individual brackets on or off from the comparison table.
- **Axis-Safe Outlier Annotation:** Built-in Grubbs' test, ROUT-style robust MAD, and Tukey 1.5x IQR (plus click any point directly on the figure to flag or restore it). Off-scale outliers are annotated cleanly above their column without squashing the value axis.
- **Clean Data Prep:** Direct copy-paste from Excel, Google Sheets, or CSV/TSV; 1-click unit/comma stripping, `ND`/`BLQ` cleanup, transpose, group sorting, and control normalization.
- **Publication & AI-Friendly Exports:** Editable vector **SVG** (preserves real text for PowerPoint/Illustrator), **300 DPI PNG** (download or 1-click copy to clipboard), copy-ready Methods text, and **`.biograph.json`** project files so you can edit manually or hand messy raw data to an AI assistant to generate a ready-to-tweak project file.

## Local Verification

```bash
node tests/verify_stats.mjs
```
