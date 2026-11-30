import Script from "next/script";

/** Loads the analytics script chosen in the environment, if any. */
export function Analytics() {
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  const umami = process.env.NEXT_PUBLIC_UMAMI_ID;
  return (
    <>
      {plausible ? (
        <>
          <Script
            defer
            data-domain={plausible}
            src={process.env.NEXT_PUBLIC_PLAUSIBLE_SRC ?? "https://plausible.io/js/script.js"}
            strategy="afterInteractive"
          />
          <Script id="plausible-queue" strategy="afterInteractive">
            {`window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}`}
          </Script>
        </>
      ) : null}
      {umami ? (
        <Script
          defer
          data-website-id={umami}
          src={process.env.NEXT_PUBLIC_UMAMI_SRC ?? "https://cloud.umami.is/script.js"}
          strategy="afterInteractive"
        />
      ) : null}
    </>
  );
}
