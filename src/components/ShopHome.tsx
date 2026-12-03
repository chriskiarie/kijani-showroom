import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { EnquiryForm } from "@/components/showroom/EnquiryForm";
import { ProductCard } from "@/components/showroom/ProductCard";
import { ShowroomExperience } from "@/components/showroom/ShowroomExperience";
import Link from "next/link";
import { shop } from "@/config/brand";
import { findProduct } from "@/config/catalog";
import { rooms } from "@/config/rooms";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "HomeGoodsStore"],
  name: shop.legalName,
  alternateName: shop.name,
  description: shop.longDescription,
  url: shop.siteUrl,
  ...(shop.phone ? { telephone: shop.phone } : {}),
  ...(shop.email ? { email: shop.email } : {}),
  image: `${shop.siteUrl}/og.jpg`,
  priceRange: shop.copy.priceRange,
  address: {
    "@type": "PostalAddress",
    streetAddress: shop.address.line1,
    addressLocality: shop.city,
    addressRegion: shop.copy.area,
    addressCountry: "KE",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:30",
      closes: "18:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "10:00",
      closes: "16:00",
    },
  ],
  sameAs: shop.instagram ? [shop.instagram] : [],
  makesOffer: shop.products.map((product) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Product", name: product.name, category: product.category },
    price: product.price,
    priceCurrency: "KES",
  })),
};

export function ShopHome({ initialRoom }: { initialRoom?: string }) {
  // A demo route (initialRoom set) is one room of the RX Engine product site: no second header,
  // and below the room only that room's own products plus a way to get one.
  const embedded = Boolean(initialRoom && rooms[initialRoom]);
  const roomProducts = embedded
    ? rooms[initialRoom!].productSlugs.flatMap((slug) => {
        const found = findProduct(slug);
        return found ? [found] : [];
      })
    : shop.products;
  const aboutImage = shop.products[3]?.images[1] ?? shop.products[0].images[0];

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {embedded ? null : <SiteHeader />}

      <main id="main" className="main--immersive">
        {/* The room is the front door: no landing page, no "enter" button in front of it. */}
        <h1 className="sr-only">
          {shop.name}: {shop.copy.hero.titleBefore} {shop.copy.hero.titleEmphasis} {shop.copy.hero.titleAfter}
        </h1>

        {/* ------------------------------------------------------- 3D showroom */}
        <ShowroomExperience initialRoom={initialRoom} />

        {/* -------------------------------------------------------- collection */}
        <section className="section collection" id="collection" aria-labelledby="collection-title">
          <div className="section__inner">
            <div className="section__head">
              <div>
                <p className="eyebrow">{embedded ? "In this room" : shop.copy.collection.eyebrow}</p>
                <h2 id="collection-title">
                  {embedded ? (
                    <>
                      Every piece, <em>one tap.</em>
                    </>
                  ) : (
                    <>
                      {shop.copy.collection.titleLine1}
                      <br />
                      {shop.copy.collection.titleLine2}
                    </>
                  )}
                </h2>
              </div>
              <p>
                {embedded
                  ? "The same products you walked past, laid out flat. On a client site, a slow phone sees this view."
                  : shop.copy.collection.intro}
              </p>
            </div>

            <div className="product-grid">
              {roomProducts.map((product, index) => (
                <ProductCard key={product.slug} product={product} index={index} />
              ))}
            </div>
          </div>
        </section>

        {embedded ? (
          <section className="section demo-cta" aria-labelledby="demo-cta-title">
            <div className="section__inner">
              <h2 id="demo-cta-title">
                Your shop, <em>as a room.</em>
              </h2>
              <p>This store is fictional, built from a kit. Yours would carry your name, colours and products.</p>
              <div className="demo-cta__actions">
                <Link className="demo-cta__btn" href="/#contact">
                  Request a preview
                </Link>
                <Link className="demo-cta__btn demo-cta__btn--ghost" href="/">
                  Back to RX Engine
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <>
        {/* ------------------------------------------------------------- about */}
        <section className="section about" id="about" aria-labelledby="about-title">
          <div className="section__inner about__grid">
            <figure className="about__media">
              <img
                src={aboutImage.src}
                alt={aboutImage.alt}
                width={aboutImage.width}
                height={aboutImage.height}
                loading="lazy"
                decoding="async"
              />
              <figcaption className="about__caption">
                Photography · {aboutImage.credit} · {aboutImage.licence}
              </figcaption>
            </figure>

            <div className="about__copy">
              <p className="eyebrow">{shop.copy.about.eyebrow}</p>
              <h2 id="about-title">{shop.copy.about.title}</h2>
              <p>{shop.longDescription}</p>
              <p>{shop.copy.about.secondParagraph}</p>
              <dl className="about__stats">
                {shop.copy.about.stats.map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.value === "years" ? new Date().getFullYear() - shop.founded : stat.value}</dt>
                    <dd>{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------- visit */}
        <section className="section visit" id="visit" aria-labelledby="visit-title">
          <div className="section__inner visit__grid">
            <div className="visit__info">
              <p className="eyebrow">{shop.copy.visit.eyebrow}</p>
              <h2 id="visit-title">{shop.copy.visit.title}</h2>
              <p>{shop.appointmentNote}</p>

              <div className="visit__details">
                <div className="visit__detail">
                  <h3>Address</h3>
                  <address>
                    {shop.address.line1}
                    <br />
                    {shop.address.line2}
                    <br />
                    {shop.address.country ? (
                      <>
                        {shop.address.country}
                        <br />
                      </>
                    ) : null}
                    {shop.address.mapUrl ? (
                      <a href={shop.address.mapUrl} target="_blank" rel="noreferrer">
                        Open in Maps ↗
                      </a>
                    ) : null}
                  </address>
                </div>

                <div className="visit__detail">
                  <h3>Opening hours</h3>
                  <div className="hours">
                    {shop.hours.map((entry) => (
                      <div key={entry.days}>
                        <span>{entry.days}</span>
                        <span>{entry.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {shop.phone || shop.email || shop.whatsapp || shop.instagram ? (
                  <div className="visit__detail">
                    <h3>Talk to us</h3>
                    <div className="visit__links">
                      {shop.phone ? <a href={`tel:${shop.phoneHref}`}>{shop.phone}</a> : null}
                      {shop.email ? <a href={`mailto:${shop.email}`}>{shop.email}</a> : null}
                      {shop.whatsapp ? (
                        <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`} rel="noreferrer">
                          WhatsApp
                        </a>
                      ) : null}
                      {shop.instagram ? (
                        <a href={shop.instagram} rel="noreferrer">
                          Instagram
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div>
              <EnquiryForm subject={`Website enquiry — ${shop.name}`} />
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------------- faq */}
        <section className="section faq" id="faq" aria-labelledby="faq-title">
          <div className="section__inner">
            <div className="section__head">
              <div>
                <p className="eyebrow">{shop.copy.faq.eyebrow}</p>
                <h2 id="faq-title">{shop.copy.faq.title}</h2>
              </div>
              <p>{shop.copy.faq.intro}</p>
            </div>

            <div className="faq__list">
              {shop.faqs.map((faq) => (
                <details className="faq__item" key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p className="faq__answer">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      {embedded ? (
        <footer className="demo-foot">
          <Link href="/credits/" prefetch={false}>
            Credits &amp; licences
          </Link>
          <span>Photography via Pexels · 3D models and HDRI by Poly Haven (CC0) · Type under the SIL Open Font License.</span>
        </footer>
      ) : (
        <SiteFooter />
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
