// Builds the demo into dist/, a folder any static host can serve.
// The CSS and JS come straight from the skills, so the demo never goes out of date.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);
rmSync(dist, { recursive: true, force: true });
mkdirSync(new URL("assets/", dist), { recursive: true });

const html = readFileSync(new URL("demo/index.html", root), "utf8");
const page = html.replace(/\.\.\/(skills\/[\w-]+\/assets\/)([\w.-]+)/g, (_, folder, file) => {
  cpSync(new URL(folder + file, root), new URL(`assets/${file}`, dist));
  return `./assets/${file}`;
});
if (page.includes("../")) throw new Error("demo/index.html still links to a file outside dist/");
writeFileSync(new URL("index.html", dist), page);
console.log("Built dist/");
