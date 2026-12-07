import fs from "fs";
import path from "path";

const CONTENT_DIR = path.join(process.cwd(), "content");

export function listHtmlFiles(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".html")) out.push(path.relative(CONTENT_DIR, full));
    }
  };
  walk(CONTENT_DIR);
  return out.sort();
}

export function readHtml(relPath: string): string | null {
  const full = path.join(CONTENT_DIR, relPath);
  if (!full.startsWith(CONTENT_DIR) || !fs.existsSync(full)) return null;
  if (!fs.statSync(full).isFile()) return null;
  return fs.readFileSync(full, "utf8");
}

export function slugToPath(slug: string[] | undefined): string {
  return slug && slug.length > 0 ? slug.join("/") : "index.html";
}

function match(html: string, re: RegExp): string | null {
  const m = html.match(re);
  return m ? m[1].trim() : null;
}

export function extractTitle(html: string): string | null {
  return match(html, /<title>([\s\S]*?)<\/title>/i);
}

export function extractBody(html: string): string {
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)
    ?? html.match(/<body[^>]*>([\s\S]*?)<\/html>/i);
  let body = m ? m[1] : html;
  return body
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<\/html>\s*$/i, "")
    .trim();
}

/** Module scripts (e.g. Mermaid init) must be re-emitted as real tags:
 *  scripts inside innerHTML never execute. */
export function extractModuleScripts(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<script\s+type="module">([\s\S]*?)<\/script>/gi)) {
    out.push(m[1].trim());
  }
  return out;
}

export function extractJsonLd(html: string): string | null {
  return match(html, /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
}

export function extractCanonical(html: string): string | null {
  return match(html, /<link\s+rel="canonical"\s+href="([^"]+)"/i);
}

export function extractMeta(html: string, attr: string): string | null {
  const escaped = attr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`<meta[^>]*(?:name|property)="${escaped}"[^>]*content="([^"]*)"`, "i");
  const alt = new RegExp(`<meta[^>]*content="([^"]*)"[^>]*(?:name|property)="${escaped}"`, "i");
  return match(html, re) ?? match(html, alt);
}

export function extractMetaAll(html: string, attr: string): string[] {
  const escaped = attr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`<meta[^>]*(?:name|property)="${escaped}"[^>]*content="([^"]*)"`, "gi");
  const alt = new RegExp(`<meta[^>]*content="([^"]*)"[^>]*(?:name|property)="${escaped}"`, "gi");
  const values: string[] = [];
  for (const source of [re, alt]) {
    for (const m of html.matchAll(source)) {
      const value = m[1].trim();
      if (value && !values.includes(value)) values.push(value);
    }
  }
  return values;
}
