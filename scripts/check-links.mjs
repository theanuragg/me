import fs from "fs";
import path from "path";

const OUT = path.join(process.cwd(), "out");
const htmlFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith(".html")) htmlFiles.push(full);
  }
})(OUT);

let broken = 0, external = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(OUT, file);
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const ref = m[1];
    if (/^(https?:)?\/\//.test(ref) || ref.startsWith("mailto:") || ref.startsWith("data:")) { external++; continue; }
    if (ref.startsWith("#")) continue;
    const base = path.dirname(file);
    const target = path.resolve(base, ref.split("#")[0].split("?")[0]);
    if (!target.startsWith(OUT)) continue;
    const ok = fs.existsSync(target) && (fs.statSync(target).isFile() || fs.existsSync(path.join(target, "index.html")));
    if (!ok) { console.log(`BROKEN in ${rel}: ${ref}`); broken++; }
  }
}
console.log(`\nchecked ${htmlFiles.length} pages, ${external} external refs, ${broken} broken internal refs`);
process.exit(broken ? 1 : 0);
