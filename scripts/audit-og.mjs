import fs from "fs";
import path from "path";

const ROOT = path.join(process.cwd(), "content");
const TAGS = [
  "og:title", "og:description", "og:image", "og:url", "og:type", "og:site_name",
  "twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:site",
  "canonical",
];

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith(".html")) files.push(full);
  }
})(ROOT);

const matrix = [];
for (const f of files.sort()) {
  const html = fs.readFileSync(f, "utf8");
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? "";
  const row = { file: path.relative(ROOT, f), missing: [] };
  for (const t of TAGS) {
    const re = t === "canonical"
      ? /rel="canonical"/i
      : new RegExp(`(?:property|name)=["']${t}["']`, "i");
    if (!re.test(head)) row.missing.push(t);
  }
  matrix.push(row);
}

for (const r of matrix) {
  console.log(`${r.missing.length ? "GAP " : "OK  "} ${r.file}${r.missing.length ? "  -> " + r.missing.join(", ") : ""}`);
}
const gaps = matrix.filter((r) => r.missing.length).length;
console.log(`\n${matrix.length - gaps}/${matrix.length} pages complete`);
