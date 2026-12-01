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
import { Mark } from "./Mark";
import { ProductFooter, ProductHeader } from "./ProductHeader";
import "@/app/product.css";

export function ProductHome() {
  const { email, whatsapp } = productContact;
  const wa = whatsapp ? `https://wa.me/${whatsappNumber(whatsapp)}` : "";

  return (
    <div className="rx">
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
            <h1>{product.tagline}</h1>
            <p className="rx-lead">{product.description}</p>
            <div className="rx-actions">
              <Link className="rx-btn" href="/demo/store/">
                Walk the demo store <span aria-hidden="true">→</span>
              </Link>
              <Link className="rx-btn rx-btn--ghost" href="/#contact">
                Request a preview
              </Link>
            </div>
            <p className="rx-fineprint">Works on phones and laptops. Nothing to install.</p>
          </div>
          <div className="rx-hero__media">
            <figure className="rx-shot rx-shot--main">
              <img src="/product/demo-store.webp" alt="The demo clothing store, seen from the door" width={1280} height={714} />
              <figcaption>Demo clothing store</figcaption>
            </figure>
            <figure className="rx-shot rx-shot--phone">
              <img src="/product/demo-phone.webp" alt="The demo boutique on a phone" width={390} height={694} />
            </figure>
          </div>
        </section>

        {/* customer view */}
        <section className="rx-section" id="product" aria-labelledby="customer-title">
          <div className="rx-head">
            <p className="rx-eyebrow">What your customers see</p>
            <h2 id="customer-title">A shop they remember, in three moves.</h2>
          </div>
          <ol className="rx-steps">
            {customerSteps.map((step, index) => (
              <li key={step.title}>
                <span className="rx-steps__n">{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* features */}
        <section className="rx-section rx-section--tint" aria-labelledby="features-title">
          <div className="rx-head">
            <p className="rx-eyebrow">What you get</p>
            <h2 id="features-title">Everything a small shop needs, nothing it has to maintain.</h2>
          </div>
          <div className="rx-grid">
            {features.map((feature) => (
              <article key={feature.title} className="rx-card">
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* demos */}
        <section className="rx-section" id="demos" aria-labelledby="demos-title">
          <div className="rx-head">
            <p className="rx-eyebrow">Try it now</p>
            <h2 id="demos-title">Two fictional shops, built from the same kits as yours.</h2>
            <p>Open one and walk it. These stores are made up, so nothing in them can be bought.</p>
          </div>
          <div className="rx-demos">
            {demos.map((demo) => (
              <Link key={demo.href} href={demo.href} className="rx-demo">
                <img src={demo.image} alt={demo.alt} width={1280} height={714} loading="lazy" />
                <div>
                  <h3>{demo.name}</h3>
                  <p>{demo.line}</p>
                  <span className="rx-link">Walk it →</span>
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
          <div className="rx-head">
            <p className="rx-eyebrow">How it works</p>
            <h2 id="how-title">From your photos to a live shop in five steps.</h2>
          </div>
          <div className="rx-how">
            <ol className="rx-timeline">
              {process.map((step, index) => (
                <li key={step.title}>
                  <span>{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <aside className="rx-need">
              <h3>What we need from you</h3>
              <ul>
                {needFromYou.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a className="rx-btn rx-btn--light" href="/templates/rx-products-template.csv" download>
                Download the spreadsheet template
              </a>
            </aside>
          </div>
        </section>

        {/* pricing */}
        <section className="rx-section" id="pricing" aria-labelledby="pricing-title">
          <div className="rx-head">
            <p className="rx-eyebrow">Pricing</p>
            <h2 id="pricing-title">One build fee, then a monthly plan.</h2>
            <p>The monthly plan covers hosting, support and small edits.</p>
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
                  Ask about {plan.name}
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
            <p className="rx-eyebrow">Questions</p>
            <h2 id="faq-title">Plain answers.</h2>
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
            <h2 id="contact-title">See your shop as a room.</h2>
            <p>
              Tell us what you sell. We will reply with the product spreadsheet template and what we need
              to build a private preview for you.
            </p>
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
    </div>
  );
}
