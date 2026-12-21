import Script from "next/script";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function Analytics() {
  // No ID configured, or running locally: do not load the tag.
  if (!GA_ID || process.env.NODE_ENV !== "production") return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
          // Phone and email link clicks, counted as conversions in GA4 (phone_click, email_click).
          document.addEventListener('click', function (e) {
            var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"], a[href^="mailto:"]') : null;
            if (!a) return;
            var tel = a.getAttribute('href').indexOf('tel:') === 0;
            gtag('event', tel ? 'phone_click' : 'email_click', { link_location: location.pathname });
          }, true);
        `}
      </Script>
    </>
  );
}
