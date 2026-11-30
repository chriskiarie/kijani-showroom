import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { EnquiryForm } from "@/components/showroom/EnquiryForm";
import { ProductCard } from "@/components/showroom/ProductCard";
import { ShowroomExperience } from "@/components/showroom/ShowroomExperience";
import { shop } from "@/config/brand";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "HomeGoodsStore"],
  name: shop.legalName,
  alternateName: shop.name,
  description: shop.longDescription,
  url: shop.siteUrl,
  telephone: shop.phone,
  email: shop.email,
  image: `${shop.siteUrl}/og.jpg`,
  priceRange: "KES 4,200–48,500",
  address: {
    "@type": "PostalAddress",
    streetAddress: shop.address.line1,
    addressLocality: "Nairobi",
    addressRegion: "Westlands",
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
  sameAs: [shop.instagram],
  makesOffer: shop.products.map((product) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Product", name: product.name, category: product.category },
    price: product.price,
    priceCurrency: "KES",
  })),
};

export default function Home() {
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
                <span>Nairobi · est. {shop.founded}</span>
                <span>Ceramics · Textiles · Furniture</span>
              </p>
              <h1 className="display" id="hero-title">
                Objects for <em>considered</em> living.
              </h1>
              <p className="hero__lead">
                {shop.description} Step inside the room below, or take your time with the collection
                first.
              </p>
              <div className="hero__actions">
                <a className="btn btn--primary" href="#showroom-experience">
                  Enter the showroom <span className="btn__arrow" aria-hidden="true">→</span>
                </a>
                <a className="btn btn--ghost" href="#collection">
                  Browse the collection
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
                <span className="hero__media-tag">The room, at four in the afternoon</span>
                <span>Westlands</span>
              </figcaption>
            </figure>
          </div>

          <div className="hero__scroll">
            <span>
              <i className="hero__scroll-line" aria-hidden="true" />
              Scroll to the showroom
            </span>
            <span>{shop.address.line1} · {shop.address.line2}</span>
          </div>
        </section>

        {/* ------------------------------------------------------- 3D showroom */}
        <ShowroomExperience />

        {/* -------------------------------------------------------- collection */}
        <section className="section collection" id="collection" aria-labelledby="collection-title">
          <div className="section__inner">
            <div className="section__head">
              <div>
                <p className="eyebrow">The collection</p>
                <h2 id="collection-title">
                  Four things,
                  <br />
                  made to be kept.
                </h2>
              </div>
              <p>
                Each piece is chosen for how it ages: stoneware that softens, brass that darkens,
                wool that holds the light. Prices include a conversation about delivery in Nairobi.
              </p>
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
              <p className="eyebrow">The shop</p>
              <h2 id="about-title">A small room, slowly assembled.</h2>
              <p>{shop.longDescription}</p>
              <p>
                We open five days a week and keep the kettle on. If you are choosing something for a
                particular corner, bring the measurements — or a photograph. We would rather find
                the right thing than sell you the nearest one.
              </p>
              <dl className="about__stats">
                <div>
                  <dt>14</dt>
                  <dd>Makers &amp; studios</dd>
                </div>
                <div>
                  <dt>{new Date().getFullYear() - shop.founded}</dt>
                  <dd>Years in Westlands</dd>
                </div>
                <div>
                  <dt>3</dt>
                  <dd>Disciplines, one room</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------- visit */}
        <section className="section visit" id="visit" aria-labelledby="visit-title">
          <div className="section__inner visit__grid">
            <div className="visit__info">
              <p className="eyebrow">Visit</p>
              <h2 id="visit-title">Come and pick things up.</h2>
              <p>{shop.appointmentNote}</p>

              <div className="visit__details">
                <div className="visit__detail">
                  <h3>Address</h3>
                  <address>
                    {shop.address.line1}
                    <br />
                    {shop.address.line2}
                    <br />
                    {shop.address.country}
                    <br />
                    <a href={shop.address.mapUrl} target="_blank" rel="noreferrer">
                      Open in Maps ↗
                    </a>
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

                <div className="visit__detail">
                  <h3>Talk to us</h3>
                  <div className="visit__links">
                    <a href={`tel:${shop.phoneHref}`}>{shop.phone}</a>
                    <a href={`mailto:${shop.email}`}>{shop.email}</a>
                    <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`} rel="noreferrer">
                      WhatsApp
                    </a>
                    <a href={shop.instagram} rel="noreferrer">
                      Instagram
                    </a>
                  </div>
                </div>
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
                <p className="eyebrow">Good to know</p>
                <h2 id="faq-title">Questions, answered plainly.</h2>
              </div>
              <p>
                Delivery, care, and how to see a piece in person. Anything else, write to us — a
                person replies, not a bot.
              </p>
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
