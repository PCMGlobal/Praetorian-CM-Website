import { ARTICLE_SEARCH_SNIPPETS } from "@/lib/seo-overrides";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText } from "@portabletext/react";
import { client } from "@/lib/sanity";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

export const revalidate = 60;

type Article = {
  _id: string;
  title: string;
  slug: { current: string };
  category: string;
  excerpt: string;
  publishedAt: string;
  readTime: number;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  body: any[];
};

async function getArticle(slug: string): Promise<Article | null> {
  try {
    return await client.fetch(
      `*[_type == "article" && slug.current == $slug][0] {
        _id,
        title,
        slug,
        category,
        excerpt,
        publishedAt,
        readTime,
        "coverImageUrl": heroImage.asset->url,
        "coverImageAlt": heroImage.alt,
        body[]{
          ...,
          _type == "image" => {
            ...,
            "url": asset->url,
            "width": asset->metadata.dimensions.width,
            "height": asset->metadata.dimensions.height
          }
        }
      }`,
      { slug }
    );
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const slugs: { slug: string }[] = await client.fetch(
      `*[_type == "article" && defined(slug.current)] { "slug": slug.current }`
    );
    return slugs.map((s) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata(
  { params }: { params: { slug: string } }
): Promise<Metadata> {
  const article = await getArticle(params.slug);
  if (!article) return { title: "Article Not Found", robots: { index: false } };
  const snippet = ARTICLE_SEARCH_SNIPPETS[params.slug];
  const searchTitle = snippet ? snippet.title : article.title;
  const searchDescription = snippet ? snippet.description : article.excerpt;
  return {
    title: snippet ? { absolute: snippet.title } : article.title,
    description: searchDescription,
    alternates: { canonical: `/news/${params.slug}` },
    openGraph: {
      type: "article",
      url: `/news/${params.slug}`,
      siteName: SITE_NAME,
      locale: "en_CA",
      title: searchTitle,
      description: searchDescription,
      publishedTime: article.publishedAt || undefined,
      images: article.coverImageUrl
        ? [{ url: article.coverImageUrl, ...(article.coverImageAlt ? { alt: article.coverImageAlt } : {}) }]
        : [{ url: "/og-image.jpg", width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: searchTitle,
      description: searchDescription,
      images: [article.coverImageUrl || "/og-image.jpg"],
    },
  };
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric" });
}

type PTBlock = {
  children?: { _type?: string; text?: string; marks?: string[] }[];
  markDefs?: { _key: string; _type: string; href?: string }[];
};

function ctaFromBlock(value?: PTBlock): { href: string; text: string } | null {
  const kids = value?.children ?? [];
  if (kids.length !== 1) return null;
  const span = kids[0];
  const text = (span.text ?? "").trim();
  if (!text) return null;
  const link = (value?.markDefs ?? []).find((d) => d._type === "link" && span.marks?.includes(d._key));
  if (!link?.href) return null;
  return { href: link.href, text };
}

type PTImage = { _key?: string; url?: string; alt?: string; width?: number; height?: number };

// Where the painted call-to-action button sits on a banner, as percentages of the
// image. The button area gets a hover and focus effect so it behaves like a button.
const BANNER_HOTSPOTS: Record<string, { left: number; top: number; width: number; height: number }> = {
  // AME Roundup 2027 "Praetorian is attending" banner (1080 x 647): "Book a Meeting"
  "8e0459be0af8123e2c93dfd5f036224f434655e3": { left: 76.37, top: 89.03, width: 19.18, height: 7.42 },
};

function hotspotFor(url?: string) {
  const id = url?.match(/\/([a-f0-9]{40})-/)?.[1];
  return id ? BANNER_HOTSPOTS[id] : undefined;
}

function ArticleImage({ value, href, label }: { value: PTImage; href?: string; label?: string }) {
  if (!value?.url) return null;
  const hotspot = hotspotFor(value.url);
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${value.url}?w=1600&auto=format`}
      alt={value.alt || ""}
      width={value.width}
      height={value.height}
      loading="lazy"
      style={{ display: "block", width: "100%", height: "auto", border: "1px solid #e4e6e7" }}
    />
  );
  return (
    <figure style={{ margin: "32px 0" }}>
      {href ? (
        <Link href={href} aria-label={label} style={{ display: "block", position: "relative" }}>
          {img}
          {hotspot && (
            <span
              className="banner-hotspot"
              aria-hidden="true"
              style={{ left: `${hotspot.left}%`, top: `${hotspot.top}%`, width: `${hotspot.width}%`, height: `${hotspot.height}%` }}
            />
          )}
        </Link>
      ) : img}
    </figure>
  );
}

const ptComponents = {
  types: {
    image: ({ value }: { value: PTImage }) => <ArticleImage value={value} />,
  },
  block: {
    normal: ({ children, value }: { children?: React.ReactNode; value?: PTBlock }) => {
      // A paragraph that holds nothing but one link renders as a call-to-action button.
      const btn = ctaFromBlock(value);
      if (btn) {
        return (
          <p style={{ margin: "8px 0 30px" }}>
            <Link href={btn.href} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#B06533", color: "#fff", textDecoration: "none", minHeight: "48px", padding: "0 26px", fontFamily: "var(--font-sora), sans-serif", fontWeight: "600", fontSize: "15px" }}>
              {btn.text}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </p>
        );
      }
      return <p style={{ fontSize: "17px", lineHeight: "1.75", color: "#3a3f42", margin: "0 0 22px" }}>{children}</p>;
    },
    h2: ({ children }: { children?: React.ReactNode }) => (
      <h2 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "26px", color: "#003E52", margin: "42px 0 16px", lineHeight: "1.25" }}>{children}</h2>
    ),
    h3: ({ children }: { children?: React.ReactNode }) => (
      <h3 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "21px", color: "#003E52", margin: "32px 0 12px", lineHeight: "1.25" }}>{children}</h3>
    ),
    blockquote: ({ children }: { children?: React.ReactNode }) => (
      <blockquote style={{ borderLeft: "3px solid #B06533", paddingLeft: "20px", margin: "28px 0", color: "#5b6266", fontStyle: "italic" }}>{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }: { children?: React.ReactNode }) => (
      <ul style={{ fontSize: "17px", lineHeight: "1.75", color: "#3a3f42", margin: "0 0 22px", paddingLeft: "22px" }}>{children}</ul>
    ),
    number: ({ children }: { children?: React.ReactNode }) => (
      <ol style={{ fontSize: "17px", lineHeight: "1.75", color: "#3a3f42", margin: "0 0 22px", paddingLeft: "22px" }}>{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }: { children?: React.ReactNode }) => (
      <li style={{ marginBottom: "6px" }}>{children}</li>
    ),
    number: ({ children }: { children?: React.ReactNode }) => (
      <li style={{ marginBottom: "6px" }}>{children}</li>
    ),
  },
  marks: {
    strong: ({ children }: { children?: React.ReactNode }) => (
      <strong style={{ fontWeight: "700", color: "#1a2226" }}>{children}</strong>
    ),
    em: ({ children }: { children?: React.ReactNode }) => (
      <em>{children}</em>
    ),
  },
};

// An image that opens the article (for example an event banner) links to the
// article's call-to-action button, so a "Book a Meeting" on the banner works.
function articleComponents(body?: (PTBlock & PTImage & { _type?: string })[]) {
  const first = body?.[0];
  const openingKey = first?._type === "image" ? first._key : undefined;
  const cta = body?.map((b) => (b._type === "block" ? ctaFromBlock(b) : null)).find((c) => c);
  if (!openingKey || !cta) return ptComponents;
  return {
    ...ptComponents,
    types: {
      image: ({ value }: { value: PTImage }) => (
        value?._key === openingKey ? <ArticleImage value={value} href={cta.href} label={cta.text} /> : <ArticleImage value={value} />
      ),
    },
  };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await getArticle(params.slug);
  if (!article) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    ...(article.coverImageUrl ? { image: [article.coverImageUrl] } : {}),
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    mainEntityOfPage: `${SITE_URL}/news/${params.slug}`,
    inLanguage: "en-CA",
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <section style={{ position: "relative", overflow: "hidden", minHeight: "420px" }}>
        {article.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImageUrl}
            alt={article.coverImageAlt || ""}
            style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
          />
        ) : (
          <div style={{ position: "absolute", inset: "0", background: "#003E52" }} />
        )}
        <div style={{ position: "absolute", inset: "0", background: "linear-gradient(100deg,rgba(0,15,22,.9) 0%,rgba(0,25,36,.82) 48%,rgba(0,15,22,.6) 100%)" }} />
        <div style={{ position: "relative", maxWidth: "1400px", margin: "0 auto", padding: "clamp(40px,5vw,72px) clamp(16px,4vw,44px)" }}>
          <Link href="/news" style={{ background: "none", border: "0", padding: "0", color: "#e3ab7c", fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontFamily: "var(--font-sora), sans-serif", fontWeight: "600", textDecoration: "none" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
            News and Insights
          </Link>
          <div style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "11px", letterSpacing: ".14em", textTransform: "uppercase", color: "#e3ab7c", marginTop: "22px" }}>{article.category}</div>
          <h1 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "800", fontSize: "clamp(28px,3.8vw,52px)", margin: "14px 0 0", color: "#fff", lineHeight: "1.1", maxWidth: "28ch" }}>{article.title}</h1>
          <div style={{ display: "flex", gap: "16px", marginTop: "18px", fontSize: "13px", color: "#9ab0b8" }}>
            <span>{formatDate(article.publishedAt)}</span>
            {article.readTime && <span>{article.readTime} min read</span>}
          </div>
        </div>
      </section>

      <section style={{ maxWidth: "740px", margin: "0 auto", padding: "clamp(46px,6vw,72px) clamp(16px,4vw,44px)" }}>
        {article.excerpt && (
          <p style={{ fontSize: "19px", lineHeight: "1.65", color: "#003E52", fontWeight: "500", margin: "0 0 36px", borderBottom: "1px solid #e4e6e7", paddingBottom: "36px" }}>{article.excerpt}</p>
        )}
        {article.body && (
          <PortableText value={article.body} components={articleComponents(article.body)} />
        )}
        <aside style={{ marginTop: "52px", padding: "28px 30px", background: "#F5F3EF", borderLeft: "4px solid #B06533" }}>
          <h2 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "20px", color: "#003E52", margin: "0 0 8px" }}>Planning a mining project?</h2>
          <p style={{ fontSize: "16px", lineHeight: "1.6", color: "#3E4E55", margin: "0 0 18px" }}>Tell us where your project stands and our senior team will advise on an independent review, an owner&apos;s team or commissioning support.</p>
          <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#003E52", color: "#fff", textDecoration: "none", minHeight: "44px", padding: "0 22px", fontFamily: "var(--font-sora), sans-serif", fontWeight: "600", fontSize: "14px" }}>
            Discuss your project
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </aside>
        <div style={{ marginTop: "40px", paddingTop: "36px", borderTop: "1px solid #e4e6e7" }}>
          <Link href="/news" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#B06533", fontFamily: "var(--font-sora), sans-serif", fontWeight: "600", fontSize: "14px", textDecoration: "none" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
            Back to News and Insights
          </Link>
        </div>
      </section>

    </main>
  );
}