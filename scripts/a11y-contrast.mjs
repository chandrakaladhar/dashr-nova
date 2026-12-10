#!/usr/bin/env node
// WCAG 2.2 AA contrast check for the colour tokens in src/app/globals.css,
// in both the light theme (first :root block) and the dark theme (the :root
// inside @media (prefers-color-scheme: dark)). Fails if any pair is too low.
//
//   npm run a11y:contrast
//
// Adding a token that is used as text or a control border? Add its pairs below.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

// [label, foreground token, background token, minimum ratio]
//   4.5 normal text (1.4.3) · 3 non-text: control borders, focus ring (1.4.11)
const PAIRS = [
  ["body text", "ink", "paper", 4.5],
  ["text in inputs", "ink", "field", 4.5],
  ["secondary text", "muted", "paper", 4.5],
  ["secondary text in inputs", "muted", "field", 4.5],
  ["links", "primary", "paper", 4.5],
  ["primary button text", "on-primary", "primary", 4.5],
  ["success text and badges", "good", "paper", 4.5],
  ["warning text and badges", "warn", "paper", 4.5],
  ["error text and badges", "bad", "paper", 4.5],
  ["in-progress badges", "busy", "paper", 4.5],
  ["input borders on page", "control", "paper", 3],
  ["input borders on field", "control", "field", 3],
  ["invalid input border", "bad", "field", 3],
  ["focus ring", "focus", "paper", 3],
];

function tokens(block) {
  const out = {};
  for (const m of block.matchAll(/--([a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g)) out[m[1]] = m[2];
  return out;
}
function rootBlock(text) {
  const start = text.indexOf(":root {");
  if (start < 0) throw new Error("no :root block found");
  let depth = 0;
  for (let i = text.indexOf("{", start); i < text.length; i++) {
    if (text[i] === "{") depth++;
    if (text[i] === "}" && --depth === 0) return text.slice(start, i + 1);
  }
  throw new Error("unterminated :root block");
}

const lightBlock = rootBlock(css);
const darkStart = css.indexOf("@media (prefers-color-scheme: dark)");
if (darkStart < 0) throw new Error("no dark-theme block found");
const light = tokens(lightBlock);
const dark = { ...light, ...tokens(rootBlock(css.slice(darkStart))) };

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

let failed = 0;
for (const [theme, t] of [["light", light], ["dark", dark]]) {
  console.log(`${theme} theme`);
  for (const [label, fg, bg, min] of PAIRS) {
    if (!t[fg] || !t[bg]) {
      console.log(`  MISSING  --${fg} or --${bg} (${label})`);
      failed++;
      continue;
    }
    const r = ratio(t[fg], t[bg]);
    const ok = r >= min;
    if (!ok) failed++;
    console.log(`  ${ok ? "pass" : "FAIL"}  ${r.toFixed(2).padStart(5)}:1  (min ${min})  ${label}  --${fg} on --${bg}`);
  }
}
if (failed) {
  console.error(`\n${failed} colour pair(s) below WCAG 2.2 AA. Adjust the tokens in src/app/globals.css.`);
  process.exit(1);
}
console.log("\nAll colour pairs meet WCAG 2.2 AA.");
