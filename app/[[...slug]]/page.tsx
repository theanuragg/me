import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  listHtmlFiles,
  readHtml,
  slugToPath,
  extractTitle,
  extractBody,
  extractJsonLd,
  extractModuleScripts,
  extractCanonical,
  extractMeta,
  extractMetaAll,
} from "@/lib/html";

type Params = { slug?: string[] };

export function generateStaticParams(): Params[] {
  return listHtmlFiles().flatMap((file) =>
    file === "index.html"
      ? [{ slug: [] }, { slug: ["index.html"] }]
      : [{ slug: file.split("/") }]
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const relPath = slugToPath(slug);
  const html = readHtml(relPath);
  if (!html) return {};

  const title = extractTitle(html) ?? relPath;
  const description = extractMeta(html, "description") ?? undefined;
  const ogTitle = extractMeta(html, "og:title") ?? title;
  const ogDesc = extractMeta(html, "og:description") ?? description;
  const ogImage = extractMeta(html, "og:image") ?? undefined;
  const ogUrl = extractMeta(html, "og:url") ?? undefined;
  const ogType = extractMeta(html, "og:type") ?? (relPath.startsWith("writing/") ? "article" : "website");
  const ogSite = extractMeta(html, "og:site_name") ?? "Anurag's Site";
  const ogLocale = extractMeta(html, "og:locale") ?? "en_US";
  const ogImgAlt = extractMeta(html, "og:image:alt") ?? title;
  const ogImgW = extractMeta(html, "og:image:width");
  const ogImgH = extractMeta(html, "og:image:height");
  const artPub = extractMeta(html, "article:published_time");
  const artAuthor = extractMeta(html, "article:author");
  const twCard = extractMeta(html, "twitter:card") ?? "summary_large_image";
  const twTitle = extractMeta(html, "twitter:title") ?? ogTitle;
  const twDesc = extractMeta(html, "twitter:description") ?? ogDesc;
  const twImage = extractMeta(html, "twitter:image") ?? ogImage;
  const twSite = extractMeta(html, "twitter:site") ?? "@theanuragg";
  const twCreator = extractMeta(html, "twitter:creator") ?? twSite;
  const twImgAlt = extractMeta(html, "twitter:image:alt") ?? title;
  const canonical = extractCanonical(html) ?? undefined;

  const keywords = extractMeta(html, "keywords")
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const robots = extractMeta(html, "robots") ?? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const googlebot = extractMeta(html, "googlebot") ?? robots;
  const author = extractMeta(html, "author") ?? artAuthor ?? undefined;
  const referrer = extractMeta(html, "referrer") ?? "strict-origin-when-cross-origin";
  const themeColor = extractMeta(html, "theme-color") ?? "#ffffff";
  const artSection = extractMeta(html, "article:section") ?? (relPath.startsWith("writing/") ? "Security" : undefined);
  const artTags = extractMetaAll(html, "article:tag");
  const artModified = extractMeta(html, "article:modified_time") ?? artPub;
  const imageType = extractMeta(html, "og:image:type") ?? undefined;
  const imageSecureUrl = extractMeta(html, "og:image:secure_url") ?? undefined;

  const image = ogImage
    ? {
        url: ogImage,
        secureUrl: imageSecureUrl,
        alt: ogImgAlt,
        ...(ogImgW && { width: Number(ogImgW) }),
        ...(ogImgH && { height: Number(ogImgH) }),
        ...(imageType && { type: imageType }),
      }
    : undefined;

  const articleOpenGraph =
    ogType === "article"
      ? {
          publishedTime: artPub,
          modifiedTime: artModified,
          authors: author ? [author] : undefined,
          section: artSection,
          tags: artTags.length > 0 ? artTags : undefined,
        }
      : {};

  return {
    title,
    description,
    keywords: keywords && keywords.length > 0 ? keywords : undefined,
    authors: author ? [{ name: author }] : undefined,
    creator: author,
    publisher: author,
    robots,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      url: ogUrl,
      siteName: ogSite,
      locale: ogLocale,
      type: ogType as any,
      images: image ? [image] : undefined,
      ...articleOpenGraph,
    } as any,
    twitter: {
      card: twCard as any,
      title: twTitle,
      description: twDesc,
      images: twImage ? [{ url: twImage, alt: twImgAlt }] : undefined,
      site: twSite,
      creator: twCreator,
    } as any,
    other: {
      googlebot,
      referrer,
      "theme-color": themeColor,
      ...(artSection ? { "article:section": artSection } : {}),
      ...(artModified ? { "article:modified_time": artModified } : {}),
      ...(artTags.length > 0 ? { "article:tag": artTags.join(", ") } : {}),
    },
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const html = readHtml(slugToPath(slug));
  if (!html) notFound();

  const body = extractBody(html);
  const jsonLd = extractJsonLd(html);
  const moduleScripts = extractModuleScripts(html);

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      {moduleScripts.map((code, i) => (
        <script key={i} type="module" dangerouslySetInnerHTML={{ __html: code }} />
      ))}
      <div dangerouslySetInnerHTML={{ __html: body }} />
    </>
  );
}
