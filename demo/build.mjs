// Builds the demo into dist/, a folder any static host can serve.
// The shared CSS and JS come straight from the skills, so the demo never goes out of date.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const demo = new URL("demo/", root);
const dist = new URL("dist/", root);
rmSync(dist, { recursive: true, force: true });
mkdirSync(new URL("assets/", dist), { recursive: true });

for (const name of readdirSync(demo).filter((file) => /\.(html|css|js)$/.test(file))) {
  const source = readFileSync(new URL(name, demo), "utf8");
  const output = source.replace(/\.\.\/(skills\/[\w-]+\/assets\/)([\w.-]+)/g, (_, folder, file) => {
    cpSync(new URL(folder + file, root), new URL(`assets/${file}`, dist));
    return `./assets/${file}`;
  });
  if (/["'(]\.\.\//.test(output)) throw new Error(`demo/${name} still links to a file outside dist/`);
  writeFileSync(new URL(name, dist), output);
}
console.log("Built dist/");
