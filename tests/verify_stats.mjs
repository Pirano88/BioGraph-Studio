import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

// 1. Privacy & Hygiene Audit across all tracked text files
const forbidden = [
  /meira\s*gtx/i,
  /benchling/i,
  /\bmcap\d+/i,
  /\bhcol\b/i,
  /\bde12\b/i,
  /\bde25\b/i,
  /\bexp\d{4,}\b/i
];

const filesToScan = ["index.html", "README.md", "manifest.json", "sw.js"];
for (const rel of filesToScan) {
  const txt = fs.readFileSync(path.join(root, rel), "utf8");
  for (const pat of forbidden) {
    assert.equal(pat.test(txt), false, `Forbidden pattern ${pat} found in ${rel}`);
  }
}
console.log("PASS: Privacy and hygiene audit (0 forbidden strings)");

// 2. Extract and verify Stats engine mathematically
const match = html.match(/const Stats = \(\(\) => \{[\s\S]*?\}\)\(\);/);
assert.ok(match, "Could not locate Stats module in index.html");
const Stats = new Function(`${match[0]}; return Stats;`)();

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

console.log("PASS: All statistical tests, outlier detectors, and curve fits verified.");
