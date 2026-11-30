"use client";

import { shop } from "@/config/brand";

export function ShowroomLoader({
  progress,
  done,
  label,
  title = shop.name,
  mark = true,
}: {
  progress: number;
  done: boolean;
  label: string;
  title?: string;
  /** The leaf mark belongs to Kijani House only. */
  mark?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <div className="loader" data-done={done} aria-hidden={done} role="status" aria-live="polite">
      <div className="loader__inner">
        {mark ? (
        <svg className="loader__mark" viewBox="0 0 40 40" aria-hidden="true">
          <rect width="40" height="40" rx="9" fill="currentColor" opacity="0.16" />
          <path d="M20 31V18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M20 21c0-6 4-10 10-10 0 6-4 10-10 10Z" fill="currentColor" />
          <path
            d="M19 25c-5 0-9-3-9-8 5 0 9 3 9 8Z"
            fill="currentColor"
            opacity="0.55"
          />
        </svg>
        ) : null}
        <p className="loader__title">{title}</p>
        <p className="loader__sub">{label}</p>
        <div
          className="loader__bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label="Loading the 3D showroom"
        >
          <div className="loader__fill" style={{ width: `${Math.max(pct, 4)}%` }} />
        </div>
        <div className="loader__pct">
          <span>Building the room</span>
          <span>{pct}%</span>
        </div>
      </div>
    </div>
  );
}
