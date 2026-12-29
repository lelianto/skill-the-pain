#!/usr/bin/env node
// Finds UI mistakes that can be seen in source code. No dependencies.
// Usage: node check-ui.mjs [file or folder ...]   (default: current folder)
// Exit code 1 when there is at least one error. Put "ui-ok" on a line to skip it.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const MARKUP = new Set([".html", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);
const STYLE = new Set([".css", ".scss"]);
const SCRIPT = new Set([".js", ".ts", ".mjs"]);
const SKIP = new Set(["node_modules", "dist", "build", "out", "coverage", "vendor"]);

const files = [];
function walk(path) {
  if (statSync(path).isDirectory()) {
    for (const name of readdirSync(path)) {
      if (!SKIP.has(name) && !name.startsWith(".")) walk(join(path, name));
    }
  } else if (!/\.(min|test|spec|stories)\.|check-ui\.mjs$/.test(path)) {
    const ext = extname(path);
    if (MARKUP.has(ext) || STYLE.has(ext) || SCRIPT.has(ext)) files.push(path);
  }
}
const targets = process.argv.slice(2);
for (const target of targets.length ? targets : ["."]) walk(target);

// [level, where it applies, pattern, advice]
const RULES = [
  ["error", "any", /transition(?:-property)?\s*:\s*all\b|\btransition-all\b/, "Name the properties to animate instead of `all`"],
  ["error", "any", /\bease-in\b(?!-out)[^;"'`]*\b(?:hover|open)\b|transition[^;]*\b(?:[6-9]\d\d|[1-9]\d{3,})ms/, "Interface transitions stay under 500ms and do not start slowly"],
  ["error", "any", /@keyframes[^{]*\{[^@]*?\b(?:width|height|top|left|margin)\s*:|transition(?:-property)?\s*:[^;]*(?<![-\w])(?:width|height|top|left|margin)(?![-\w])/, "Animate translate, scale, or opacity instead of layout properties"],
  ["error", "any", /scale\(0\)|\bscale:\s*0\s*;|\bscale-0\b/, "Start from scale 0.95 or higher; nothing real grows from zero"],
  ["error", "markup", /<(?:div|span|li|tr|td)\b[^>]*\b(?:onClick|onclick|@click|on:click)\s*=/, "Use <button> for actions and <a href> for navigation"],
  ["error", "any", /\bwindow\.(?:alert|confirm|prompt)\(|(?<![\w.])(?:alert|confirm)\(\s*["'`]/, "Replace native popups with a message in the page or a dialog"],
  ["error", "markup", /lorem ipsum|\bJohn Doe\b|\bJane Doe\b|\bAcme\b/i, "Write real content for this product"],
  ["warn", "any", /\b100vh\b|\bh-screen\b|\bmin-h-screen\b/, "Use 100dvh so mobile browser bars do not cut content"],
  ["warn", "any", /#(?:6366f1|8b5cf6|7c3aed|a855f7|667eea|764ba2)\b|\b(?:from|via|to)-(?:indigo|purple|violet|fuchsia)-\d/i, "This purple gradient look is a default; choose a color for the subject"],
  ["warn", "any", /background-clip:\s*text|\bbg-clip-text\b/, "Gradient text is a cliche and hurts legibility; use a solid color"],
  ["warn", "markup", />\s*(?:\p{Extended_Pictographic}\uFE0F?\s*)+</u, "Use one icon set instead of emoji as icons"],
  ["warn", "markup", /<img\b(?![^>]*\balt\s*=)[^>]*>/, "Add alt text (alt=\"\" when decorative)"],
  ["warn", "markup", />\s*(?:Submit|Click here|Learn more|OK)\s*</, "Say what happens: \"Save changes\", \"Read the guide\""],
  ["warn", "any", /animation\s*:[^;]*\bbounce\b|\banimate-bounce\b/, "Remove looping decoration; motion should explain a change"],
];

const LIMITS = { "font sizes": 8, "corner radii": 5, "raw colors": 14 };
const used = { "font sizes": new Set(), "corner radii": new Set(), "raw colors": new Set() };
const all = { animates: false, reduced: false, focusRemoved: null, focusStyled: false };
const found = [];
const add = (level, file, line, advice) => found.push({ level, file, line, advice });

for (const file of files) {
  const source = readFileSync(file, "utf8");
  const ext = extname(file);
  const shown = relative(process.cwd(), file).replaceAll("\\", "/");
  // Blank out comments but keep line numbers
  const text = source.replace(/\/\*(?![^*]*ui-ok)[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " "));

  text.split("\n").forEach((line, index) => {
    if (line.includes("ui-ok") || /^\s*\/\//.test(line)) return;
    for (const [level, where, pattern, advice] of RULES) {
      if (where === "markup" && !MARKUP.has(ext)) continue;
      if (pattern.test(line)) add(level, shown, index + 1, advice);
    }
    if (/outline\s*:\s*(?:none|0)\b|\boutline-none\b/.test(line)) all.focusRemoved ??= [shown, index + 1];
    for (const m of line.matchAll(/font-size\s*:\s*([^;}"']+)|\btext-\[([^\]]+)\]/g)) {
      const value = (m[1] ?? m[2]).trim();
      if (!value.includes("var(")) used["font sizes"].add(value);
    }
    for (const m of line.matchAll(/border-radius\s*:\s*([^;}"']+)|\brounded-\[([^\]]+)\]/g)) {
      const value = (m[1] ?? m[2]).trim();
      if (!/var\(|^(?:0|50%|999|inherit)/.test(value)) used["corner radii"].add(value);
    }
    if (!/^\s*--/.test(line) && !SCRIPT.has(ext)) {
      for (const m of line.matchAll(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b(?=[\s;,)"'])/gi)) used["raw colors"].add(m[0].toLowerCase());
    }
  });

  if (/\b(?:animation|transition)\s*:|\banimate-|\btransition-(?:transform|opacity)|\.animate\(|(?:framer-motion|motion\/react)/.test(text)) all.animates = true;
  if (/prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|reducedMotion/.test(text)) all.reduced = true;
  if (/:focus-visible|focus-visible:|focus:ring/.test(text)) all.focusStyled = true;
}

if (all.animates && !all.reduced) add("error", "(project)", 0, "There is motion but nothing handles prefers-reduced-motion");
if (all.focusRemoved && !all.focusStyled) add("error", ...all.focusRemoved, "Focus outline removed without a :focus-visible replacement");
for (const [name, limit] of Object.entries(LIMITS)) {
  if (used[name].size > limit) add("warn", "(project)", 0, `${used[name].size} different ${name} outside tokens (aim for ${limit} or fewer): ${[...used[name]].slice(0, 10).join(", ")}`);
}

found.sort((a, b) => a.level.localeCompare(b.level) || a.file.localeCompare(b.file) || a.line - b.line);
for (const f of found) console.log(`${f.level.toUpperCase().padEnd(5)} ${f.file}${f.line ? `:${f.line}` : ""}  ${f.advice}`);
const errors = found.filter((f) => f.level === "error").length;
console.log(`\n${files.length} files, ${errors} errors, ${found.length - errors} warnings`);
process.exitCode = errors ? 1 : 0;
