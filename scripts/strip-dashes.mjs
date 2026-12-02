import fs from "fs";
import path from "path";

// Replace em-dashes with commas in prose, leaving <pre>/<code>/<svg>/
// <script>/<style> blocks untouched.
const ROOT = path.join(process.cwd(), "content");
const PROTECT = /(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<svg[\s\S]*?<\/svg>|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/gi;

let files = 0, dashes = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { walk(full); continue; }
    if (!e.name.endsWith(".html")) continue;
    const html = fs.readFileSync(full, "utf8");
    let count = (html.match(/—/g) || []).length;
    if (!count) continue;
    const parts = html.split(PROTECT);
    const out = parts
      .map((seg) =>
        seg.startsWith("<pre") || seg.startsWith("<code") || seg.startsWith("<svg") ||
        seg.startsWith("<script") || seg.startsWith("<style")
          ? seg
          : seg
              .replace(/\s*—\s*/g, ", ")
              .replace(/,\s*,+/g, ",")
              .replace(/\s+,/g, ",")
      )
      .join("");
    const after = (out.match(/—/g) || []).length;
    fs.writeFileSync(full, out);
    files++;
    dashes += count - after;
    console.log(`${path.relative(ROOT, full)}: ${count - after} removed, ${after} kept (code/svg)`);
  }
})(ROOT);
console.log(`\n${files} files, ${dashes} em-dashes removed`);
