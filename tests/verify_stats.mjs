import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

// 1. Offline-capability & PWA hygiene checks (zero external CDN dependencies)
assert.equal(/<script[^>]+src=["']https?:/i.test(html), false, "index.html must not load external scripts");
assert.equal(/<link[^>]+href=["']https?:/i.test(html), false, "index.html must not load external stylesheets/links");
const manifestObj = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
assert.equal(manifestObj.name, "BioGraph Studio");
assert.ok(Array.isArray(manifestObj.icons) && manifestObj.icons.length >= 1, "manifest.json must declare icons");
const swText = fs.readFileSync(path.join(root, "sw.js"), "utf8");
assert.ok(swText.includes("biograph-studio-v2"), "sw.js must use cache version biograph-studio-v2");
console.log("PASS: Offline-capability & PWA hygiene checks");

// 2. Extract and verify Stats engine mathematically
const statsMatch = html.match(/const Stats = \(\(\) => \{[\s\S]*?\}\)\(\);/);
assert.ok(statsMatch, "Could not locate Stats module in index.html");
const Stats = new Function(`${statsMatch[0]}; return Stats;`)();

const approx = (actual, expected, tol = 1e-4, label = "") => {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected} (+/- ${tol}), got ${actual}`
  );
};

const g1 = [1.2, 1.5, 1.1, 1.4, 1.3, 1.6];
const g2 = [3.4, 3.9, 3.1, 3.6, 4.1, 3.5];
const g3 = [5.8, 6.2, 5.1, 6.6, 5.5, 6.0];

// Student's t-test
const st = Stats.studentTTest(g1, g2);
approx(st.stat, -13.6510, 1e-3, "Student t-stat");
assert.equal(st.df, 10);
assert.ok(st.p < 1e-6, "Student t p-value");

// Welch's t-test
const wt = Stats.welchTTest(g1, g2);
approx(wt.stat, -13.6510, 1e-3, "Welch t-stat");
approx(wt.df, 7.5442, 1e-3, "Welch df");
assert.ok(wt.p < 1e-5, "Welch p-value");

// Paired t-test
const pt = Stats.pairedTTest(g1.map((v, i) => [v, g2[i]]));
approx(pt.stat, -17.1727, 1e-3, "Paired t-stat");
assert.equal(pt.df, 5);
assert.ok(pt.p < 1e-4, "Paired p-value");

// Mann-Whitney U
const mw = Stats.mannWhitneyU(g1, g2);
assert.equal(mw.stat, 0);
approx(mw.p, 0.005075, 5e-4, "Mann-Whitney p");

// One-Way ANOVA
const an = Stats.oneWayAnovaCore([g1, g2, g3]);
approx(an.F, 207.8528, 1e-2, "ANOVA F");
assert.equal(an.df1, 2);
assert.equal(an.df2, 15);
assert.ok(an.p < 1e-10, "ANOVA p");

// Tukey Studentized Range (q=4.0, k=3, df=15 -> p ~ 0.0321)
const tp = Stats.ptukeyUpper(4.0, 3, 15);
approx(tp, 0.03213, 1e-3, "Tukey HSD p");

// Kruskal-Wallis
const kw = Stats.kruskalWallis([g1, g2, g3], [[0, 1], [0, 2], [1, 2]]);
approx(kw.H, 15.1579, 1e-3, "Kruskal-Wallis H");
approx(kw.p, 0.000511, 1e-4, "Kruskal-Wallis p");

// Outlier detection (Grubbs, ROUT, IQR)
const withOutlier = [1.4, 1.6, 1.3, 1.8, 48.0, 1.5];
assert.deepEqual([...Stats.detectOutliers(withOutlier, "grubbs", false)], [4]);
assert.deepEqual([...Stats.detectOutliers(withOutlier, "grubbs", true)], [4]);
assert.deepEqual([...Stats.detectOutliers(withOutlier, "rout", false)], [4]);
assert.deepEqual([...Stats.detectOutliers(withOutlier, "iqr", false)], [4]);

// Linear Regression
const lr = Stats.linearRegression([1, 2, 3, 4, 5], [2.1, 3.9, 6.2, 8.1, 9.8]);
approx(lr.slope, 1.96, 1e-4, "LinReg slope");
approx(lr.r2, 0.99761, 1e-4, "LinReg R2");
assert.ok(lr.p < 1e-4, "LinReg p");

// 4PL Sigmoid Dose-Response
const f4 = Stats.fit4PL(
  [0.01, 0.03, 0.1, 0.3, 1, 3, 10, 30, 100],
  [4.2, 6.1, 11.8, 28.4, 56.2, 81.5, 93.4, 96.8, 98.1]
);
approx(f4.ec50, 0.796, 0.02, "4PL EC50");
assert.ok(f4.r2 > 0.999, "4PL R2");

// Kaplan-Meier survival estimate & exact median
const km1 = Stats.kaplanMeier([10, 15, 20, 25, 30, 40], [1, 1, 0, 1, 1, 0]);
assert.equal(km1.n, 6);
assert.equal(km1.eventsTotal, 4);
assert.equal(km1.censoredTotal, 2);
// At t=10: S=5/6 (0.8333); t=15: S=(5/6)*(4/5)=2/3 (0.6667); t=20: censored; t=25: S=(2/3)*(2/3)=4/9 (0.4444 <= 0.5 -> median = 25); t=30: S=(4/9)*(1/2)=2/9 (0.2222)
assert.equal(km1.medianSurvival, 25);
approx(km1.steps[km1.steps.length - 1].s, (5 / 6) * (4 / 5) * (2 / 3) * (1 / 2), 1e-4, "KM final S");

// Mantel-Cox Log-Rank test (2-group strongly separated cohorts)
const lr2 = Stats.logRankTest([
  { times: [5, 8, 10, 12, 15, 18], events: [1, 1, 1, 1, 1, 1] },
  { times: [25, 30, 35, 40, 45, 50], events: [1, 1, 1, 1, 1, 1] }
]);
assert.equal(lr2.df, 1);
assert.ok(lr2.chi2 > 8, `Expected strong Log-Rank chi2 > 8, got ${lr2.chi2}`);
assert.ok(lr2.p < 0.01, `Expected Log-Rank p < 0.01, got ${lr2.p}`);

// Mantel-Cox Log-Rank test (3-group)
const lr3 = Stats.logRankTest([
  { times: [5, 8, 10, 12], events: [1, 1, 1, 1] },
  { times: [15, 20, 22, 28], events: [1, 1, 0, 1] },
  { times: [35, 40, 50, 55], events: [1, 0, 0, 0] }
]);
assert.equal(lr3.df, 2);
assert.ok(isFinite(lr3.chi2) && lr3.chi2 > 4, `Expected 3-group Log-Rank chi2 > 4, got ${lr3.chi2}`);
assert.ok(lr3.p < 0.1, `Expected 3-group Log-Rank p < 0.1, got ${lr3.p}`);

console.log("PASS: All statistical tests, outlier detectors, curve fits, KM, and Log-Rank verified.");

// 3. Smart PNG (iTXt) & SVG (<metadata>) codec round-trip tests
const codecMatch = html.match(/const SCHEMA_VERSION = [\s\S]*?const SvgMeta = \(\(\) => \{[\s\S]*?\}\)\(\);/);
assert.ok(codecMatch, "Could not locate PngMeta/SvgMeta codec");
const { PngMeta, SvgMeta, SCHEMA_VERSION, META_KEYWORD } = new Function(
  `${codecMatch[0]}; return { PngMeta, SvgMeta, SCHEMA_VERSION, META_KEYWORD };`
)();

// Minimal valid 1x1 white PNG
const minimalPng = Buffer.from(
  "89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de" +
  "0000000c4944415408d763f8ffff3f0005fe02fea73581840000000049454e44ae426082",
  "hex"
);
const samplePayload = JSON.stringify({
  app: "BioGraph Studio",
  schemaVersion: SCHEMA_VERSION,
  dataMode: "column",
  headers: ["Ctrl", "Test \u03bcM"],
  rows: [["1", "2"], ["3", "4"]],
  config: { title: "Title with ]]> & UTF-8 \u00b1 SD" }
});

const enrichedPng = PngMeta.injectPngMetadata(minimalPng.buffer.slice(minimalPng.byteOffset, minimalPng.byteOffset + minimalPng.byteLength), META_KEYWORD, samplePayload);
// Verify PNG still ends cleanly with IEND chunk
const tailType = String.fromCharCode(enrichedPng[enrichedPng.length - 8], enrichedPng[enrichedPng.length - 7], enrichedPng[enrichedPng.length - 6], enrichedPng[enrichedPng.length - 5]);
assert.equal(tailType, "IEND", "Enriched PNG must end with IEND chunk");
// Verify extracted UTF-8 JSON matches identically
const extractedPng = PngMeta.extractPngMetadata(enrichedPng.buffer, META_KEYWORD);
assert.equal(extractedPng, samplePayload, "PNG iTXt metadata round-trip mismatch");

// SVG <metadata> round-trip including tricky ]]> CDATA sequence
const baseSvg = '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>';
const enrichedSvg = SvgMeta.embedSvgMetadata(baseSvg, samplePayload, SCHEMA_VERSION);
const extractedSvg = SvgMeta.extractSvgMetadata(enrichedSvg);
assert.deepEqual(extractedSvg, JSON.parse(samplePayload), "SVG metadata round-trip mismatch");

console.log("PASS: Smart PNG (iTXt) and SVG (<metadata>) codecs verified.");

// 4. Backwards & forwards schema compatibility tests (migrateProject)
const palettesMatch = html.match(/const PALETTES = \{[\s\S]*?\n\};/);
const chartTypesMatch = html.match(/const CHART_TYPES = \[[\s\S]*?\n\];/);
const sizePresetsMatch = html.match(/const SIZE_PRESETS = \{[\s\S]*?\n\};/);
const defCfgMatch = html.match(/function DEFAULT_CONFIG\(\) \{[\s\S]*?\n\}/);
const migrateMatch = html.match(/function migrateProject\(rawObj\) \{[\s\S]*?\n\}/);
assert.ok(palettesMatch && chartTypesMatch && sizePresetsMatch && defCfgMatch && migrateMatch, "Missing migration helpers");

const migrateProject = new Function(
  `const SCHEMA_VERSION = ${SCHEMA_VERSION}; ${palettesMatch[0]}; ${chartTypesMatch[0]}; ${sizePresetsMatch[0]}; ${defCfgMatch[0]}; ${migrateMatch[0]}; return migrateProject;`
)();

// Case A: Old v1 payload (no schemaVersion, unknown legacy palette alias, ragged rows, missing config keys)
const v1Old = {
  app: "BioGraph Studio",
  version: 1,
  dataMode: "column",
  headers: ["A", "B"],
  rows: [["1", "2"], ["3"]],
  config: { chartType: "bar_dots", palette: "legacy_custom_theme", title: "Old Graph" }
};
const m1 = migrateProject(v1Old);
assert.equal(m1.fromVersion, 1);
assert.equal(m1.isNewerVersion, false);
assert.equal(m1.project.config.palette, "navy_berry", "Unknown old palette must safely fall back");
assert.equal(m1.project.config.title, "Old Graph");
assert.equal(m1.project.rows[1].length, 2, "Ragged rows should normalize to column count");
assert.equal(m1.project.config.showDots, true, "Missing config keys must get defaults");

// Case B: Future v99 payload (newer schemaVersion, unknown chartType & statTest)
const v99Future = {
  app: "BioGraph Studio",
  schemaVersion: 99,
  dataMode: "survival",
  headers: ["Day", "Ctrl", "Tx"],
  rows: [["10", "1", "0"]],
  config: { chartType: "future_3d_holo", statTest: "quantum_anova", palette: "unknown_v99_pal", title: "Future File", extraUnknownFlag: true }
};
const m99 = migrateProject(v99Future);
assert.equal(m99.fromVersion, 99);
assert.equal(m99.isNewerVersion, true);
assert.equal(m99.project.config.chartType, "kaplan_meier", "Unknown chartType should fall back to mode default");
assert.equal(m99.project.config.statTest, "auto", "Unknown statTest should fall back to auto");
assert.equal(m99.project.config.palette, "navy_berry");
assert.equal(m99.project.config.title, "Future File");

console.log("PASS: Backwards (v1) and forwards (v99) schema migration verified.");
