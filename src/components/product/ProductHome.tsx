import Link from "next/link";
import {
  customerSteps,
  demos,
  faqs,
  features,
  kits,
  needFromYou,
  plans,
  pricingNotes,
  process,
  product,
} from "@/config/product";
import { productContact, productUrl } from "@/lib/site-mode";
import { whatsappNumber } from "@/lib/whatsapp";
import { ContactForm } from "./ContactForm";
import { Laptop, Phone } from "./Devices";
import { RevealRoot, Tilt } from "./Motion";
import { Mark } from "./Mark";
import { ProductFooter, ProductHeader } from "./ProductHeader";
import "@/app/product.css";

export function ProductHome() {
  const { email, whatsapp } = productContact;
  const wa = whatsapp ? `https://wa.me/${whatsappNumber(whatsapp)}` : "";

  return (
    <RevealRoot className="rx">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ProductHeader />

      <main id="main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                { "@type": "WebSite", name: product.name, url: productUrl, description: product.metaDescription },
                {
                  "@type": "Service",
                  name: `${product.name} 3D storefronts`,
                  serviceType: "3D online storefront",
                  areaServed: "KE",
                  description: product.description,
                },
              ],
            }),
          }}
        />
        {/* hero */}
        <section className="rx-hero">
          <div className="rx-hero__copy">
            <p className="rx-eyebrow">3D storefronts for retailers</p>
            <h1>
              Your shop, as a room people can <em>walk into.</em>
            </h1>
            <p className="rx-lead">{product.description}</p>
            <div className="rx-actions">
              <Link className="rx-btn" href="/demo/store/">
                <span>Walk the demo store</span> <span aria-hidden="true">→</span>
              </Link>
              <Link className="rx-btn rx-btn--ghost" href="/#contact">
                <span>Request a preview</span>
              </Link>
            </div>
            <p className="rx-fineprint">Phones and laptops. Nothing to install.</p>
          </div>
          <Tilt className="rx-hero__media">
            <div className="rx-hero__stage">
              <Laptop src="/product/demo-store.webp" alt="The demo clothing store on a laptop, seen from just inside the door" />
              <Phone
                className="rx-hero__phone"
                src="/product/phone-boutique.webp"
                alt="The demo boutique on an iPhone"
              />
            </div>
            <p className="rx-caption">
              <b>Fig. 1</b> Demo clothing store on a laptop. Demo boutique on a phone.
            </p>
          </Tilt>
        </section>

        <div className="rx-marquee" aria-hidden="true">
          <div>
            {[0, 1].map((n) => (
              <p key={n}>
                <span>Walk in</span> ✺ <span>Look closer</span> ✺ <span>Order on WhatsApp</span> ✺ <span>Walk in</span> ✺{" "}
                <span>Look closer</span> ✺ <span>Order on WhatsApp</span> ✺{" "}
              </p>
            ))}
          </div>
        </div>

        {/* customer view */}
        <section className="rx-section" id="product" aria-labelledby="customer-title">
          <div className="rx-head rx-reveal">
            <p className="rx-eyebrow">01 · What customers see</p>
            <h2 id="customer-title">
              Three <em>moves.</em>
            </h2>
          </div>
          <ol className="rx-steps">
            {customerSteps.map((step, index) => (
              <li key={step.title} className="rx-reveal" style={{ ["--d" as string]: `${index * 90}ms` }}>
                <span className="rx-steps__n">{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* features */}
        <section className="rx-section rx-section--tint" aria-labelledby="features-title">
          <div className="rx-head rx-reveal">
            <p className="rx-eyebrow">02 · What you get</p>
            <h2 id="features-title">
              Everything it needs. <em>Nothing to look after.</em>
            </h2>
          </div>
          <div className="rx-grid">
            {features.map((feature, index) => (
              <article key={feature.title} className="rx-card rx-reveal" style={{ ["--d" as string]: `${(index % 3) * 80}ms` }}>
                <span className="rx-card__n">{String(index + 1).padStart(2, "0")}</span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* demos */}
        <section className="rx-section" id="demos" aria-labelledby="demos-title">
          <div className="rx-head rx-reveal">
            <p className="rx-eyebrow">03 · Try it now</p>
            <h2 id="demos-title">
              Walk two <em>shops.</em>
            </h2>
            <p>Fictional, built from the same kits as yours.</p>
          </div>
          <div className="rx-demos">
            {demos.map((demo, index) => (
              <Link key={demo.href} href={demo.href} className="rx-demo rx-reveal" style={{ ["--d" as string]: `${index * 100}ms` }}>
                <div className="rx-demo__img">
                  <img src={demo.image} alt={demo.alt} width={1440} height={900} loading="lazy" />
                  <span className="rx-demo__go" aria-hidden="true">
                    Walk it
                    <i>↗</i>
                  </span>
                </div>
                <div className="rx-demo__plate">
                  <h3>{demo.name}</h3>
                  <p>{demo.line}</p>
                </div>
              </Link>
            ))}
          </div>
          <ul className="rx-kits" aria-label="Kits">
            {kits.map((kit) => (
              <li key={kit.name} data-status={kit.status.toLowerCase()}>
                <strong>{kit.name}</strong>
                <span>{kit.status}</span>
                <p>{kit.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* how it works */}
        <section className="rx-section rx-section--dark" id="how" aria-labelledby="how-title">
          <div className="rx-head rx-reveal">
            <p className="rx-eyebrow">04 · How it works</p>
            <h2 id="how-title">
              Five steps to <em>live.</em>
            </h2>
          </div>
          <div className="rx-how">
            <ol className="rx-timeline">
              {process.map((step, index) => (
                <li key={step.title} className="rx-reveal" style={{ ["--d" as string]: `${index * 60}ms` }}>
                  <span>{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <aside className="rx-need rx-reveal">
              <h3>From you</h3>
              <ul>
                {needFromYou.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a className="rx-btn rx-btn--light" href="/templates/rx-products-template.csv" download>
                <span>Download the spreadsheet template</span>
              </a>
            </aside>
          </div>
        </section>

        {/* pricing */}
        <section className="rx-section" id="pricing" aria-labelledby="pricing-title">
          <div className="rx-head">
            <p className="rx-eyebrow">05 · Pricing</p>
            <h2 id="pricing-title">
              One build fee, then <em>monthly.</em>
            </h2>
            <p>Monthly covers hosting, support and small edits.</p>
          </div>
          <div className="rx-plans">
            {plans.map((plan) => (
              <article key={plan.name} className="rx-plan" data-featured={"featured" in plan ? "true" : undefined}>
                <h3>{plan.name}</h3>
                <p className="rx-plan__price">{plan.build}</p>
                <p className="rx-plan__monthly">{plan.monthly}</p>
                <ul>
                  {plan.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link className="rx-btn rx-btn--ghost" href="/#contact">
                  <span>Ask about {plan.name}</span>
                </Link>
              </article>
            ))}
          </div>
          <ul className="rx-notes">
            {pricingNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>

        {/* faq */}
        <section className="rx-section rx-section--tint" id="faq" aria-labelledby="faq-title">
          <div className="rx-head">
            <p className="rx-eyebrow">06 · Questions</p>
            <h2 id="faq-title">
              Plain <em>answers.</em>
            </h2>
          </div>
          <div className="rx-faq">
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* contact */}
        <section className="rx-section rx-contact" id="contact" aria-labelledby="contact-title">
          <div className="rx-contact__copy">
            <Mark size={72} />
            <h2 id="contact-title">
              See your shop <em>as a room.</em>
            </h2>
            <p>Tell us what you sell. We reply with the spreadsheet template and what we need for a private preview.</p>
            {wa || email ? (
              <ul className="rx-contact__direct">
                {wa ? (
                  <li>
                    <a href={wa} rel="noreferrer">
                      WhatsApp us
                    </a>
                  </li>
                ) : null}
                {email ? (
                  <li>
                    <a href={`mailto:${email}`}>{email}</a>
                  </li>
                ) : null}
              </ul>
            ) : null}
          </div>
          <ContactForm email={email} whatsapp={whatsapp} />
        </section>
      </main>

      <ProductFooter />
    </RevealRoot>
  );
}
