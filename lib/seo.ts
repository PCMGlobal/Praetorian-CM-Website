import type { Metadata } from "next";

// Single source of truth for site-wide SEO values.
// NAP (name, address, phone) here must match the website footer, Google Business Profile
// and every directory listing exactly.

export const SITE_URL = "https://www.praetoriancm.com";
export const SITE_NAME = "Praetorian Construction Management";
export const LEGAL_NAME = "Praetorian Construction Management Ltd.";
export const DEFAULT_DESCRIPTION =
  "Owner's team construction management for the global mining sector, with AI-powered cost intelligence built in.";
export const DEFAULT_OG_IMAGE = { url: "/og-image.jpg", width: 1200, height: 630, alt: SITE_NAME };

type PageMetadataInput = {
  /** Page title. Gets " | Praetorian Construction Management" added unless absoluteTitle is true. */
  title: string;
  absoluteTitle?: boolean;
  description: string;
  /** Path of the page, for example "/about". Used for the canonical URL and the social share URL. */
  path: string;
  /** Keep the page out of search results (it stays reachable by direct link). */
  noindex?: boolean;
};

// Next.js does not merge Open Graph or Twitter tags from the root layout into a page: a page that
// sets only a title and description shares the home page's social preview. Build every page's
// metadata here so its LinkedIn, X and Facebook preview shows its own title and description.
export function pageMetadata({ title, absoluteTitle, description, path, noindex }: PageMetadataInput): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website",
      url: path,
      siteName: SITE_NAME,
      locale: "en_CA",
      title: socialTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      legalName: LEGAL_NAME,
      alternateName: ["Praetorian CM", "PCML"],
      url: `${SITE_URL}/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/pcml-logo-nav.svg`,
      },
      image: `${SITE_URL}/og-image.jpg`,
      description:
        "Owner's team construction management for the global mining sector, with AI-powered cost intelligence built in.",
      telephone: "+1-780-989-0289",
      email: "info@praetoriancm.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "201-10441 178 Street NW",
        addressLocality: "Edmonton",
        addressRegion: "AB",
        postalCode: "T5S 1R5",
        addressCountry: "CA",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 53.5476,
        longitude: -113.6266,
      },
      areaServed: ["Canada", "United States", "Mexico", "Peru", "Guatemala", "Armenia"].map(
        (name) => ({ "@type": "Country", name })
      ),
      knowsAbout: [
        "Owner's team construction management",
        "Mining construction management",
        "EPCM advisory",
        "Project controls",
        "Construction cost intelligence",
        "HSSE leadership",
      ],
      sameAs: [
        "https://www.linkedin.com/company/praetorian-construction-management",
        "https://www.youtube.com/@PraetorianCM",
        "https://x.com/PraetorianCMgmt",
        "https://www.instagram.com/praetoriancm",
      ],
      memberOf: {
        "@type": "Organization",
        name: "Canadian Institute of Mining, Metallurgy and Petroleum",
        alternateName: "CIM",
        url: "https://www.cim.org/",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      alternateName: "Praetorian CM",
      inLanguage: "en-CA",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};
