import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { EnquiryForm } from "@/components/showroom/EnquiryForm";
import { ProductCard } from "@/components/showroom/ProductCard";
import { ShowroomExperience } from "@/components/showroom/ShowroomExperience";
import { shop } from "@/config/brand";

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
  const heroImage = shop.products[1]?.images[1] ?? shop.products[0].images[0];
  const aboutImage = shop.products[3]?.images[1] ?? shop.products[0].images[0];

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main">
        {/* ------------------------------------------------------------ hero */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__grid">
            <div className="hero__copy">
              <p className="hero__kicker">
                <span>{shop.city} · est. {shop.founded}</span>
                <span>{shop.copy.hero.kickerTags}</span>
              </p>
              <h1 className="display" id="hero-title">
                {shop.copy.hero.titleBefore} <em>{shop.copy.hero.titleEmphasis}</em> {shop.copy.hero.titleAfter}
              </h1>
              <p className="hero__lead">
                {shop.description} {shop.copy.hero.leadExtra}
              </p>
              <div className="hero__actions">
                <a className="btn btn--primary" href="#showroom-experience">
                  {shop.copy.hero.primaryCta} <span className="btn__arrow" aria-hidden="true">→</span>
                </a>
                <a className="btn btn--ghost" href="#collection">
                  {shop.copy.hero.secondaryCta}
                </a>
              </div>
            </div>

            <figure className="hero__media">
              <img
                src={heroImage.src}
                alt={heroImage.alt}
                width={heroImage.width}
                height={heroImage.height}
                fetchPriority="high"
                decoding="async"
              />
              <figcaption>
                <span className="hero__media-tag">{shop.copy.hero.imageTag}</span>
                <span>{shop.copy.area}</span>
              </figcaption>
            </figure>
          </div>

          <div className="hero__scroll">
            <span>
              <i className="hero__scroll-line" aria-hidden="true" />
              {shop.copy.hero.scrollLabel}
            </span>
            <span>{shop.address.line1} · {shop.address.line2}</span>
          </div>
        </section>

        {/* ------------------------------------------------------- 3D showroom */}
        <ShowroomExperience initialRoom={initialRoom} />

        {/* -------------------------------------------------------- collection */}
        <section className="section collection" id="collection" aria-labelledby="collection-title">
          <div className="section__inner">
            <div className="section__head">
              <div>
                <p className="eyebrow">{shop.copy.collection.eyebrow}</p>
                <h2 id="collection-title">
                  {shop.copy.collection.titleLine1}
                  <br />
                  {shop.copy.collection.titleLine2}
                </h2>
              </div>
              <p>{shop.copy.collection.intro}</p>
            </div>

            <div className="product-grid">
              {shop.products.map((product, index) => (
                <ProductCard key={product.slug} product={product} index={index} />
              ))}
            </div>
          </div>
        </section>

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
      </main>

      <SiteFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
