# BioGraph Studio

A clean, single-file scientific graphing and statistics studio that runs **100% locally in your browser** with zero external dependencies, zero servers, and zero subscription fees.

## Use It Two Ways

1. **Online + Automatic Offline App (GitHub Pages PWA):**
   Open `https://pirano88.github.io/BioGraph-Studio/` in Chrome or Edge. On first visit, the built-in Service Worker caches the entire app locally, and you can click **Install app** in the address bar to pin it to your desktop/taskbar. Once cached, it works completely offline and auto-updates whenever you reconnect.
2. **Standalone Local File (Zero Internet Required):**
   Download `index.html` (or `git clone` / `git pull` this repo) and double-click `index.html` in any modern browser. Everything runs offline inside that single file.

> **Privacy:** All pasted datasets, statistics, and exported figures stay strictly inside your browser's local memory. Nothing is transmitted to GitHub or any external server.

## Key Features

- **12 Scientific Plot Types:** Bar + individual dots (linear and true log10 with superscript `10^n` ticks), **Dot Plot** (mean/median bar + SD whiskers + jittered dots), Box + dots, Violin + dots, Horizontal ranked bar screens with dual threshold lines, Paired before/after slope plots, Grouped 2-way bars, **Time-Course** lines (with error ribbons and significance markers), 100% Stacked bars, **Kaplan-Meier Survival Curves** (with censored ticks, median survival, and Log-Rank test), **Heatmap** matrices (sequential or diverging color ramps with colorbar), and XY scatter with Linear Regression (95% CI) or 4PL Sigmoid Dose-Response (EC50/IC50).
- **Smart PNG & SVG Re-Editing (Like Double-Click Embedding, Zero IT Required):** Every exported PNG (`iTXt` metadata chunk) and SVG (`<metadata>` tag) quietly embeds the full versioned BioGraph project (`schemaVersion: 2`) right inside the image file (~2 KB extra, invisible to PowerPoint). Drag and drop any exported BioGraph PNG or SVG back onto the app to instantly restore your exact table, stats, outliers, and colors. Older v1 files migrate cleanly automatically, and newer future schemas open safely without crashing.
- **Built-in Statistical Engine + Smart Advisor:** Unpaired Student's t-test, Welch's t-test, Paired t-test, Mann-Whitney U, Wilcoxon signed-rank, One-Way ANOVA (Tukey HSD or Holm-Sidak vs Control), Welch's ANOVA, Kruskal-Wallis + Dunn's post-hoc, grouped within-category Holm-Sidak tests, Mantel-Cox **Log-Rank survival test**, and optional **Test on Log10 values** for titres and log-normal assays.
- **Auto-Stacked Significance Brackets:** Automatic interval packing keeps `*`, `**`, `***`, `****`, or exact `p`-value brackets cleanly stacked with zero overlaps. Toggle individual brackets on or off from the comparison table.
- **Axis-Safe Outlier Annotation:** Built-in Grubbs' test, ROUT-style robust MAD, and Tukey 1.5x IQR (plus click any point directly on the figure to flag or restore it). Off-scale outliers are annotated cleanly above their column without squashing the value axis.
- **Clean Data Prep:** Direct copy-paste from Excel, Google Sheets, or CSV/TSV; 1-click unit/comma stripping, `ND`/`BLQ` cleanup, transpose, group sorting, and control normalization.
- **Publication & AI-Friendly Exports:** Editable vector **Smart SVG**, **Smart 300 DPI PNG**, copy-ready Methods text, and **`.biograph.json`** project files so you can edit manually or hand messy raw data to an AI assistant to generate a ready-to-tweak project file.

## Re-Editing a Graph From PowerPoint

1. Save your graph from BioGraph Studio as a **Smart PNG** or **Smart SVG** and insert it into PowerPoint. (Note: pasting via the Windows clipboard can strip custom PNG metadata, so keep the saved file or insert via **Insert -> Pictures -> From Device**.)
2. Later, right-click the picture in PowerPoint -> **Save as Picture** (or grab your saved PNG/SVG) and **drag-and-drop it onto BioGraph Studio**.
3. Make your edits, click **Copy PNG**, then in PowerPoint right-click the old picture -> **Change Picture -> From Clipboard** (preserves exact size, position, and animations).
4. *Optional auto-refresh:* Insert the saved PNG via **Insert -> Pictures -> Link to File**. Overwriting that file updates the slide automatically next time you open the deck.

## Local Verification

```bash
node tests/verify_stats.mjs
```
