import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const ROOT = path.join(process.cwd(), "content");
const SITE = "https://anurag.me";
// Crawler-safe defaults: no spaces, no %20, no webp/avif, >=1200x628 for the card.
const DEFAULT_IMG = "/og/default-card.jpg";
const PREFERRED = {
  "index.html": "/og/default-card.jpg",
  "rustscope.html": "/og/rustscope.jpg",
  "vanity-gpu.html": "/og/vanity-gpu.jpg",
  "writing/article-traffic-tsunami.html": "/og/traffic-tsunami.jpg",
  "writing/article-ikshana.html": "/og/ikshana.jpg",
};

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith(".html")) files.push(full);
  }
})(ROOT);

function gitDate(f) {
  try {
    return execSync(`git log -1 --format=%cs -- "${path.relative(process.cwd(), f)}"`)
      .toString().trim() || null;
  } catch { return null; }
}

function imgDims(abs) {
  try {
    const w = Number(execSync(`sips -g pixelWidth "${abs}"`).toString().match(/(\d+)\s*$/)[1]);
    const h = Number(execSync(`sips -g pixelHeight "${abs}"`).toString().match(/(\d+)\s*$/)[1]);
    return w && h ? { w, h } : null;
  } catch { return null; }
}

function pageRel(f) {
  return path.relative(ROOT, f).split(path.sep).join("/");
}

// first local <img> in body -> absolute site URL + local file
function bodyImage(html, rel) {
  const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? "";
  for (const m of body.matchAll(/<img[^>]*src="([^"]+)"/gi)) {
    const src = m[1];
    if (/^(https?:)?\/\//.test(src) || src.startsWith("data:")) continue;
    if (/\.(webp|avif)$/i.test(src)) continue; // crawler-hostile formats
    if (/[^A-Za-z0-9._\-/]/.test(src)) continue; // filenames needing %-encoding (spaces, parens)
    const base = path.posix.join(path.posix.dirname(rel), src);
    const site = path.posix.normalize("/" + base);
    const local = path.join(process.cwd(), "public", site);
    if (fs.existsSync(local)) return { site, local };
  }
  return null;
}

// set-or-replace: always converge the tag to the given value
function setTag(html, tag, attr, value, changes) {
  const re = new RegExp(`(<meta\\s+(?:property|name)=["']${tag}["']\\s+content=")([^"]*)(")`, "i");
  if (re.test(html)) {
    html = html.replace(re, `$1${value}$3`);
    return html;
  }
  const anchor = /<meta\s+property="og:image"[\s\S]*?>/i.test(html)
    ? /(<meta\s+property="og:image"[^>]*>)/i
    : /(<link\s+rel="canonical"[^>]*>)/i;
  if (!anchor.test(html)) { changes.push(`SKIP ${tag}`); return html; }
  return html.replace(anchor, (m) => `${m}\n  <meta ${attr}="${tag}" content="${value}">`);
}

for (const f of files.sort()) {
  let html = fs.readFileSync(f, "utf8");
  const rel = pageRel(f);
  const isArticle = rel.startsWith("writing/");
  const url = `${SITE}/${rel === "index.html" ? "" : rel}`;
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? rel;
  const changes = [];

  const curOgRaw = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i)?.[1] ?? null;
  const cand = bodyImage(html, rel);

  let chosen = null;
  let dims = null;
  const preferred = PREFERRED[rel];
  if (preferred) {
    chosen = { url: SITE + preferred };
    dims = imgDims(path.join(process.cwd(), "public", preferred));
  } else if (curOgRaw && /^https?:\/\/[^/]+\/.+/.test(curOgRaw) && !/%20/.test(curOgRaw) && !/\.(webp|avif)$/i.test(curOgRaw)) {
    chosen = { url: curOgRaw }; // existing, well-formed, crawler-safe
  } else if (cand) {
    chosen = { url: SITE + encodeURI(cand.site) };
    dims = imgDims(cand.local);
  }
  if (!chosen) chosen = { url: SITE + DEFAULT_IMG };

  if (curOgRaw !== chosen.url) {
    if (curOgRaw) {
      html = html.replace(/(<meta\s+property="og:image"\s+content=")[^"]*(")/i, `$1${chosen.url}$2`);
      html = html.replace(/(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i, `$1${chosen.url}$2`);
    } else {
      html = html.replace(/(<link\s+rel="canonical"[^>]*>)/i,
        `$1\n  <meta property="og:image" content="${chosen.url}">\n  <meta name="twitter:image" content="${chosen.url}">`);
    }
    changes.push("og:image->" + chosen.url.replace(SITE, ""));
  }

  html = setTag(html, "og:site_name", "property", "Anurag's Site", changes);
  html = setTag(html, "og:locale", "property", "en_US", changes);
  html = setTag(html, "og:type", "property", isArticle ? "article" : "website", changes);
  html = setTag(html, "og:url", "property", url, changes);
  html = setTag(html, "og:title", "property", title, changes);
  html = setTag(html, "og:image:alt", "property", title, changes);
  if (dims) {
    html = setTag(html, "og:image:width", "property", String(dims.w), changes);
    html = setTag(html, "og:image:height", "property", String(dims.h), changes);
  }
  html = setTag(html, "twitter:card", "name", "summary_large_image", changes);
  html = setTag(html, "twitter:site", "name", "@theanuragg", changes);
  html = setTag(html, "twitter:creator", "name", "@theanuragg", changes);
  html = setTag(html, "twitter:title", "name", title, changes);
  html = setTag(html, "twitter:image:alt", "name", title, changes);
  if (isArticle) {
    const d = gitDate(f);
    if (d) html = setTag(html, "article:published_time", "property", d, changes);
    html = setTag(html, "article:author", "property", "Anurag", changes);
  }

  fs.writeFileSync(f, html);
  console.log(`${rel}: ${changes.length ? changes.join(", ") : "already optimal"}`);
}
