// Crawl every internal link on the dev server, like a user clicking.
import fs from "fs";
import path from "path";

const BASE = process.argv[2] || "http://localhost:3001";
const CONTENT = path.join(process.cwd(), "content");

// seed: every route generateStaticParams produces
const routes = [];
(function walk(dir, rel = "") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) walk(path.join(dir, e.name), r);
    else if (e.name.endsWith(".html")) {
      routes.push(r === "index.html" ? "/" : `/${r}`);
      if (r === "index.html") routes.push("/index.html");
    }
  }
})(CONTENT);

const seen = new Set();
const queue = [...routes];
const bad = [];
const external = new Set();

function resolveLink(pageUrl, href) {
  if (/^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("data:")) { external.add(href); return null; }
  if (href.startsWith("#") || /['"(){}]/.test(href)) return null;
  return new URL(href.split("#")[0].split("?")[0], BASE + pageUrl).pathname;
}

async function fetchPage(url) {
  const res = await fetch(BASE + url, { redirect: "follow" });
  return res;
}

(async () => {
  while (queue.length) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    let res, html;
    try {
      res = await fetchPage(url);
      html = await res.text();
    } catch (e) { bad.push([url, "FETCH_ERROR"]); continue; }
    if (res.status !== 200) { bad.push([url, String(res.status)]); continue; }
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = resolveLink(url, m[1]);
      if (target && !seen.has(target)) queue.push(target);
    }
  }
  console.log(`crawled ${seen.size} URLs, ${external.size} external refs`);
  if (bad.length) { console.log("BROKEN:"); for (const [u, s] of bad) console.log(`  ${s} ${u}`); }
  else console.log("no broken internal URLs");
  process.exit(bad.length ? 1 : 0);
})();
