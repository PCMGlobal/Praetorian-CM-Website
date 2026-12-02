import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import CTABanner from "@/app/components/CTABanner";
import Link from "next/link";
import { client } from "@/lib/sanity";
import { AccordionItem } from "./AccordionItem";
import { SERVICE_PAGES, servicePath } from "@/lib/service-pages";

export const metadata: Metadata = pageMetadata({
  title: "Owner's Team Services for Mining Construction",
  description: "Embedded owner's team support, project controls, HSSE leadership, and cost intelligence. Four integrated service families for the global mining sector.",
  path: "/services",
});

export const revalidate = 60;

type AccordionItemType = { _key: string; title: string; body: string };
type ServiceColumn = { _key: string; number: string; title: string; subtitle: string; items: AccordionItemType[] };
type DeliveryCard = { _key: string; title: string; borderColour: string; body: Array<{children: Array<{text: string}>}> };
type ServicePageData = { serviceColumns: ServiceColumn[]; deliveryCards: DeliveryCard[] };

function getPortableText(body: Array<{children: Array<{text: string}>}>): string {
  if (!body || !Array.isArray(body)) return "";
  return body.map(block => block.children?.map((c: {text: string}) => c.text).join("")).join("\n\n");
}

async function getServicePage(): Promise<ServicePageData | null> {
  try {
    return await client.fetch(
      `*[_type == "servicePage"][0]{
        serviceColumns[]{ _key, number, title, subtitle, items[]{ _key, title, body } },
        deliveryCards[]{ _key, title, borderColour, body }
      }`
    );
  } catch {
    return null;
  }
}

const colIds = ["owners-team-support", "project-services", "construction-execution", "operational-consulting"];

export default async function ServicesPage() {
  const data = await getServicePage();
  const columns = data?.serviceColumns ?? [];
  const cards = data?.deliveryCards ?? [];

  return (
    <main>
      <div>
        <section style={{ position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: "0", backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundImage: "url(/images/photos/pcml-hero-02.jpg)" }}></div>
          <div style={{ position: "absolute", inset: "0", background: "linear-gradient(100deg,rgba(0,15,22,.9) 0%,rgba(0,25,36,.72) 48%,rgba(0,15,22,.4) 100%)" }}></div>
          <div style={{ position: "relative", maxWidth: "1400px", margin: "0 auto", padding: "clamp(40px,5vw,72px) clamp(16px,4vw,44px)" }}>
            <Link href="/" style={{ background: "none", border: "0", padding: "0", color: "#e3ab7c", fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontFamily: "var(--font-sora), sans-serif", fontWeight: "600" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
              Home
            </Link>
            <div style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "12px", letterSpacing: ".2em", textTransform: "uppercase", color: "#e3ab7c", marginTop: "22px" }}>Services</div>
            <h1 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "800", fontSize: "clamp(25px,3.45vw,43px)", margin: "14px 0 0", color: "#fff", lineHeight: "1.04", maxWidth: "22ch" }}>Owner&apos;s Team Services for Mining Construction</h1>
            <p style={{ fontSize: "16.5px", lineHeight: "1.62", maxWidth: "62ch", color: "#c3d0d4", margin: "18px 0 0" }}>Four service families, one integrated owner&apos;s team. Praetorian scales from a single embedded specialist to a full owner&apos;s project management office. Every engagement is staffed against your stage gates, not ours.</p>
          </div>
        </section>
        <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
          {columns.map((col, i) => (
            <section
              key={col._key}
              id={colIds[i]}
              style={{
                background: i % 2 === 0 ? "#ffffff" : "#f7f7f7",
                padding: "clamp(10px,1.5vw,18px) 0",
                scrollMarginTop: "120px"
              }}
            >
              <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 clamp(16px,4vw,44px)" }}>
                {i === 0 && (
                  <div style={{ marginBottom: "clamp(12px,1.5vw,18px)" }}>
                    <div style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "18px", letterSpacing: ".12em", textTransform: "uppercase", color: "#B06533", marginBottom: "12px" }}>Our Services</div>
                    <div style={{ width: '64px', height: '3px', background: '#B06533', margin: '18px 0 18px' }}></div>
                    <h2 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "clamp(20px,2.2vw,28px)", margin: "0", color: "#003E52" }}>What We Do</h2>
                  </div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "clamp(20px,3vw,40px)", alignItems: "start" }}>
                  <div>
                    <div style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "18px", letterSpacing: ".12em", textTransform: "uppercase", color: "#B06533", marginBottom: "12px" }}>{col.number}</div>
                    <h2 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "20px", margin: "0 0 12px", color: "#003E52", lineHeight: "1.2" }}>{col.title}</h2>
                    <p style={{ fontSize: "15px", lineHeight: "1.7", color: "#555c60", margin: "0" }}>{col.subtitle}</p>
                    {SERVICE_PAGES.find(s => s.columnKey === col._key) && (
                      <Link href={servicePath(SERVICE_PAGES.find(s => s.columnKey === col._key)!.slug)} style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginTop: "14px", color: "#B06533", fontFamily: "var(--font-sora), sans-serif", fontWeight: "600", fontSize: "14px", textDecoration: "none" }}>
                        {SERVICE_PAGES.find(s => s.columnKey === col._key)!.title}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                      </Link>
                    )}
                  </div>
                  <div style={{ borderTop: "1px solid #e4e6e7" }}>
                    {(col.items ?? []).map(item => <AccordionItem key={item._key} title={item.title} body={item.body} />)}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
        <section id="our-approach" style={{ background: "#003E52", padding: "clamp(24px,3vw,36px) 0", scrollMarginTop: "120px" }}>
          <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 clamp(16px,4vw,44px)" }}>
            <div style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "18px", letterSpacing: ".12em", textTransform: "uppercase", color: "#B06533", marginBottom: "12px" }}>Our Approach</div>
            <div style={{ width: '64px', height: '3px', background: '#B06533', margin: '18px 0 18px' }}></div>
            <h2 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "clamp(30px,3.6vw,44px)", margin: "0 0 12px", color: "#ffffff" }}>How We Deliver</h2>
            <p style={{ fontSize: "16px", lineHeight: "1.7", color: "#c3d0d4", margin: "0 0 20px", textAlign: "justify" }}>Praetorian delivers value through early engagement, disciplined execution, and the deployment of proven tools and technologies. From the first stage gate through final turnover, our teams are equipped with the systems, processes, and intelligence platforms that keep projects on budget, on schedule, and in control.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(480px,1fr))", gap: "clamp(20px,2.6vw,28px)" }}>
              {cards.map(card => (
                <div key={card._key} data-reveal="" style={{ background: "#fff", padding: "32px 30px", borderLeft: `4px solid ${card.borderColour}` }}>
                  <h3 style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: "700", fontSize: "20px", color: "#003E52", margin: "0 0 14px" }}>{card.title}</h3>
                  {getPortableText(card.body).split("\n\n").map((para, idx, arr) => (
                    <p key={idx} style={{ fontSize: "14.5px", lineHeight: "1.75", color: "#555c60", margin: idx < arr.length - 1 ? "0 0 14px" : "0" }}>{para}</p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
          <CTABanner />
    </main>
  );
}
