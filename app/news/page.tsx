import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import CTABanner from "@/app/components/CTABanner";
import Link from "next/link";
import { client } from "@/lib/sanity";
import ArticleGrid from "@/app/news/ArticleGrid";

export const metadata: Metadata = pageMetadata({
  title: "News and Insights",
  description: "Cost intelligence, project controls, safety leadership, and AI in mining construction. Perspectives from the owner's side of the table. Updated regularly.",
  path: "/news",
});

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
  coverIsBanner?: boolean;
};

type NewsPageData = {
  eyebrow?: string;
  heading?: string;
  intro?: string;
};

// Matches what's live today -- shown whenever the "News Page" document hasn't
// been created/published in Sanity Studio yet, so the site never regresses.
const DEFAULT_NEWS: NewsPageData = {
  eyebrow: "News and Insights",
  heading: "Perspectives from the owner's side of the table",
  intro: "Praetorian's team writes about cost intelligence, project controls, safety leadership, and the application of AI to mining construction management.",
};

async function getInitialArticles(): Promise<Article[]> {
  try {
    return await client.fetch(
      `*[_type == "article" && defined(slug.current)] | order(publishedAt desc) [0...4] {
        _id, title, slug, category, excerpt, publishedAt, readTime,
        "coverImageUrl": coalesce(select(body[0]._type == "image" => body[0].asset->url), heroImage.asset->url),
        "coverIsBanner": body[0]._type == "image"
      }`
    );
  } catch {
    return [];
  }
}

async function getTotalCount(): Promise<number> {
  try {
    return await client.fetch(`count(*[_type == "article" && defined(slug.current)])`);
  } catch {
    return 0;
  }
}

async function getNewsPage(): Promise<NewsPageData | null> {
  try {
    return await client.fetch(
      `*[_type == "newsPage"][0]{ eyebrow, heading, intro }`
    );
  } catch {
    return null;
  }
}

export default async function NewsPage() {
  const [articles, total, newsData] = await Promise.all([getInitialArticles(), getTotalCount(), getNewsPage()]);
  const news = newsData ?? DEFAULT_NEWS;
  return (
    <main>
      <div>
        <section style={{ position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: "0", backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundImage: "url(/images/photos/pcml-article-costIntel.jpg)" }} />
          <div style={{ position: "absolute", inset: "0", background: "linear-gradient(100deg,rgba(0,15,22,.9) 0%,rgba(0,25,36,.72) 48%,rgba(0,15,22,.4) 100%)" }} />
          <div style={{ position: "relative", maxWidth: "1400px", margin: "0 auto", padding: "clamp(40px,5vw,72px) clamp(16px,4vw,44px)" }}>
            <Link href="/" style={{ background: "none", border: "0", padding: "0", color: "#e3ab7c", fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontFamily: "var(--font-sora), sans-serif", fontWeight: "600", textDecoration: "none" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
              Home
            </Link>
            <div style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "12px", letterSpacing: ".2em", textTransform: "uppercase", color: "#e3ab7c", marginTop: "22px" }}>{news.eyebrow}</div>
            <h1 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "800", fontSize: "clamp(25px,3.45vw,43px)", margin: "14px 0 0", color: "#fff", lineHeight: "1.04", maxWidth: "26ch" }}>{news.heading}</h1>
            <p style={{ fontSize: "16.5px", lineHeight: "1.62", maxWidth: "62ch", color: "#c3d0d4", margin: "18px 0 0" }}>{news.intro}</p>
          </div>
        </section>
        <section style={{ maxWidth: "1400px", margin: "0 auto", padding: "clamp(46px,6vw,84px) clamp(16px,4vw,44px)" }}>
          {articles.length === 0 ? (
            <p style={{ color: "#5b6266", fontSize: "16px", textAlign: "center" }}>No articles published yet. Check back soon.</p>
          ) : (
            <ArticleGrid initialArticles={articles} total={total} />
          )}
          <div style={{ textAlign: "center", marginTop: "46px", paddingTop: "34px", borderTop: "1px solid #e4e6e7" }}>
            <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#003E52", color: "#fff", textDecoration: "none", minHeight: "44px", padding: "0 22px", fontFamily: "var(--font-sora), sans-serif", fontWeight: "600", fontSize: "14px" }}>Subscribe to Insights</Link>
          </div>
        </section>
      </div>
          <CTABanner />
    </main>
  );
}
