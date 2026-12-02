import fs from "fs";
import path from "path";

// Next static export appends ".html" to route names, so the dev-friendly
// route "/documentation.html" emits as "documentation.html.html".
// Rename back to the site's real URLs.
const OUT = path.join(process.cwd(), "out");
let n = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { walk(full); continue; }
    if (e.name.endsWith(".html.html")) {
      fs.renameSync(full, full.slice(0, -".html".length));
      n++;
    }
  }
})(OUT);
console.log(`postbuild: renamed ${n} double-extension files`);
