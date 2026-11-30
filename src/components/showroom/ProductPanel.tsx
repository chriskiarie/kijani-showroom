"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { shop } from "@/config/brand";
import { activeClient } from "@/config/clients";
import { track } from "@/lib/analytics";
import { orderLink } from "@/lib/whatsapp";
import { type Product } from "@/config/shop";
import { formatPrice } from "@/lib/format";
import { EnquiryForm } from "./EnquiryForm";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProductPanel({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => setMounted(true), []);

  // Reset the secondary state whenever a different piece opens.
  useEffect(() => {
    if (product) track("product_view", { slug: product.slug });
    setShowForm(false);
    if (panelRef.current) panelRef.current.scrollTop = 0;
  }, [product?.slug]);

  useEffect(() => {
    if (!product) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 30);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => node.offsetParent !== null,
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(timer);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      restoreRef.current?.focus?.();
    };
  }, [product, onClose]);

  const whatsappNumber = activeClient.commerce?.whatsapp ?? shop.whatsapp;

  if (!mounted || !product) return null;

  function revealForm() {
    setShowForm(true);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      formRef.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
    }, 60);
  }

  return createPortal(
    <>
      <button
        type="button"
        className="panel-backdrop"
        aria-label="Close the product details"
        onClick={onClose}
      />
      <div
        className="product-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-panel-title"
        ref={panelRef}
      >
        <div className="product-panel__bar">
          <span>{product.category} · {product.shopName ?? shop.name}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            ref={closeRef}
            aria-label="Close details"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>

        {product.images.length > 0 ? (
        <div className="product-panel__media">
          {product.images.slice(0, 3).map((image, index) => (
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          ))}
        </div>
        ) : null}

        <div className="product-panel__body">
          <p className="eyebrow">{product.category}</p>
          <h2 id="product-panel-title">{product.name}</h2>
          <p className="product-panel__price">
            {formatPrice(product.price)} <small>{product.leadTime}</small>
          </p>
          <p className="product-panel__desc">{product.description}</p>
          <p className="product-panel__story">{product.story}</p>

          <dl className="spec-list">
            <div>
              <dt>Materials</dt>
              <dd>{product.materials}</dd>
            </div>
            <div>
              <dt>Dimensions</dt>
              <dd>{product.dimensions}</dd>
            </div>
            <div>
              <dt>Lead time</dt>
              <dd>{product.leadTime}</dd>
            </div>
          </dl>

          <div className="product-panel__actions">
            {whatsappNumber ? (
              <a
                className="btn btn--primary"
                href={orderLink({
                  number: whatsappNumber,
                  product,
                  shopName: product.shopName ?? shop.name,
                  siteUrl: shop.siteUrl,
                })}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("whatsapp_click", { slug: product.slug, from: "panel" })}
              >
                Order on WhatsApp
              </a>
            ) : null}
            <button
              type="button"
              className={whatsappNumber ? "btn btn--ghost" : "btn btn--primary"}
              onClick={revealForm}
            >
              Enquire about this piece
            </button>
            {product.shopName ? null : (
              <a className="btn btn--ghost" href="#visit" onClick={onClose}>
                Visit the shop
              </a>
            )}
          </div>

          <div ref={formRef}>
            {showForm ? (
              <EnquiryForm
                compact
                interest={product.name}
                subject={`Enquiry — ${product.name} — ${product.shopName ?? shop.name}`}
              />
            ) : null}
          </div>
        </div>

        <p className="panel-close-hint">Press Esc or tap outside to close</p>
      </div>
    </>,
    document.body,
  );
}
