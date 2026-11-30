"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { zipSync, strToU8 } from "fflate";
import { activeClient } from "@/config/clients";
import { kits } from "@/config/kits";
import {
  emptyRow, rowsFromCsv, slugify, toCsv, validateRows, type AdminRow,
} from "@/lib/catalogue-csv";

type Photo = { blob: Blob; url: string };

const rowsFromRoom = (roomIndex: number): AdminRow[] =>
  activeClient.rooms[roomIndex].products.map((p) => ({
    slug: p.slug, name: p.name, category: p.category, price: String(p.price),
    description: p.description, story: p.story, materials: p.materials,
    dimensions: p.dimensions, leadTime: p.leadTime,
    image: p.images[0]?.src ?? "", imageAlt: p.images[0]?.alt ?? "",
    credit: p.images[0]?.credit ?? "", licence: p.images[0]?.licence ?? "",
  }));

/** Resize a photo to max 1200 px and encode as webp, entirely in the browser. */
async function toWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that image"))), "image/webp", 0.8),
  );
}

const FIELDS: { key: keyof AdminRow; label: string; wide?: boolean; area?: boolean }[] = [
  { key: "name", label: "Name" },
  { key: "category", label: "Category" },
  { key: "price", label: "Price (KES)" },
  { key: "leadTime", label: "Lead time" },
  { key: "description", label: "Short description", wide: true, area: true },
  { key: "story", label: "Story (optional)", wide: true, area: true },
  { key: "materials", label: "Materials" },
  { key: "dimensions", label: "Dimensions" },
  { key: "credit", label: "Photo credit" },
  { key: "licence", label: "Photo licence" },
];

function loadDraft(roomIndex: number): AdminRow[] {
  try {
    const raw = localStorage.getItem(`rx-draft:${activeClient.id}:${activeClient.rooms[roomIndex].id}`);
    if (raw) return JSON.parse(raw) as AdminRow[];
  } catch {
    /* no draft */
  }
  return rowsFromRoom(roomIndex);
}

/** Client-only (loaded with ssr: false), so reading the draft during init is safe. */
export function AdminEditor() {
  const [roomIndex, setRoomIndex] = useState(0);
  return <RoomEditor key={roomIndex} roomIndex={roomIndex} setRoomIndex={setRoomIndex} />;
}

function RoomEditor({ roomIndex, setRoomIndex }: { roomIndex: number; setRoomIndex: (i: number) => void }) {
  const [rows, setRows] = useState<AdminRow[]>(() => loadDraft(roomIndex));
  const [photos, setPhotos] = useState<Record<string, Photo>>({});
  const [notice, setNotice] = useState("");
  const slugTouched = useRef(new Set<number>());
  const room = activeClient.rooms[roomIndex];
  const slotCount = kits[room.kit].frameSlots.length;

  useEffect(() => {
    try {
      localStorage.setItem(`rx-draft:${activeClient.id}:${room.id}`, JSON.stringify(rows));
    } catch {
      /* private window: the draft just won't survive a reload */
    }
  }, [rows, room.id]);

  const hasImage = (row: AdminRow) => Boolean(photos[row.slug] || row.image);
  const problems = useMemo(() => validateRows(rows, hasImage), [rows, photos]); // eslint-disable-line react-hooks/exhaustive-deps
  const overSlots = rows.length - slotCount;

  const update = (i: number, key: keyof AdminRow, value: string) =>
    setRows((rs) =>
      rs.map((r, n) => {
        if (n !== i) return r;
        const next = { ...r, [key]: value };
        if (key === "name" && !slugTouched.current.has(i)) next.slug = slugify(value);
        return next;
      }),
    );

  const move = (i: number, d: number) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const copy = [...rs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  async function setPhoto(i: number, file: File | undefined) {
    if (!file) return;
    const row = rows[i];
    if (!row.slug) return setNotice("Give the product a name first, then add its photo.");
    try {
      const blob = await toWebp(file);
      if (blob.size > 400 * 1024) return setNotice("That photo is still over 400 KB after shrinking. Try a simpler or smaller one.");
      setPhotos((p) => ({ ...p, [row.slug]: { blob, url: URL.createObjectURL(blob) } }));
      setNotice("");
    } catch (e) {
      setNotice((e as Error).message);
    }
  }

  async function importCsv(file: File | undefined) {
    if (!file) return;
    const { rows: next, errors } = rowsFromCsv(await file.text());
    if (errors.length) return setNotice(errors.join(" "));
    slugTouched.current = new Set(next.map((_, i) => i));
    setRows(next);
    setNotice(`Loaded ${next.length} products. Photos in a spreadsheet are paths; re-add any that are missing.`);
  }

  async function download() {
    if (problems.size) return setNotice("Fix the highlighted products first.");
    if (overSlots > 0) return setNotice(`This room has ${slotCount} wall slots; remove ${overSlots} product${overSlots > 1 ? "s" : ""} or move them to another room.`);
    const files: Record<string, Uint8Array> = {};
    const out = await Promise.all(
      rows.map(async (row) => {
        const path = `images/${row.slug}.webp`;
        let blob: Blob | undefined = photos[row.slug]?.blob;
        if (!blob && row.image) blob = await (await fetch(row.image)).blob();
        if (blob) files[path] = new Uint8Array(await blob.arrayBuffer());
        return { ...row, image: path };
      }),
    );
    files["products.csv"] = strToU8(toCsv(out));
    files["README.txt"] = strToU8(
      `Catalogue for ${activeClient.id} / ${room.id}\n\nSend this whole folder back. To publish:\n  node scripts/import-catalogue.mjs ${activeClient.id} products.csv ${room.id}\n`,
    );
    const url = URL.createObjectURL(new Blob([zipSync(files) as BlobPart], { type: "application/zip" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeClient.id}-${room.id}-catalogue.zip`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Downloaded. Send the zip to your developer to publish.");
  }

  return (
    <main className="admin">
      <header className="admin__top">
        <div>
          <p className="eyebrow">Catalogue editor</p>
          <h1>{activeClient.brand.name}</h1>
        </div>
        <Link href="/" className="btn btn--ghost">Back to site</Link>
      </header>

      <p className="admin__lead">
        Edit your products here, then download the catalogue. Nothing is published until your
        developer imports it, and your changes are saved in this browser as a draft.
      </p>

      <div className="admin__bar">
        {activeClient.rooms.length > 1 ? (
          <label>
            Room
            <select value={roomIndex} onChange={(e) => setRoomIndex(Number(e.target.value))}>
              {activeClient.rooms.map((r, i) => (
                <option key={r.id} value={i}>{r.label}</option>
              ))}
            </select>
          </label>
        ) : null}
        <span className={overSlots > 0 ? "admin__count admin__count--bad" : "admin__count"}>
          {rows.length} of {slotCount} wall slots used
        </span>
        <label className="btn btn--ghost admin__file">
          Load a spreadsheet (CSV)
          <input type="file" accept=".csv,text/csv" onChange={(e) => importCsv(e.target.files?.[0])} />
        </label>
        <button type="button" className="btn btn--primary" onClick={download}>Download catalogue</button>
      </div>

      {notice ? <p className="admin__notice" role="status">{notice}</p> : null}

      <ol className="admin__list">
        {rows.map((row, i) => {
          const errs = problems.get(i);
          const src = photos[row.slug]?.url ?? row.image;
          return (
            <li key={i} className={errs ? "admin__card admin__card--bad" : "admin__card"}>
              <div className="admin__photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {src ? <img src={src} alt="" /> : <span>No photo</span>}
                <label className="admin__upload">
                  {src ? "Change photo" : "Add photo"}
                  <input type="file" accept="image/*" onChange={(e) => setPhoto(i, e.target.files?.[0])} />
                </label>
              </div>
              <div className="admin__fields">
                {FIELDS.map((f) => (
                  <label key={f.key} className={f.wide ? "admin__field admin__field--wide" : "admin__field"}>
                    {f.label}
                    {f.area ? (
                      <textarea rows={2} value={row[f.key]} onChange={(e) => update(i, f.key, e.target.value)} />
                    ) : (
                      <input value={row[f.key]} inputMode={f.key === "price" ? "numeric" : undefined} onChange={(e) => update(i, f.key, e.target.value)} />
                    )}
                  </label>
                ))}
                <label className="admin__field">
                  Web name
                  <input
                    value={row.slug}
                    onChange={(e) => {
                      slugTouched.current.add(i);
                      update(i, "slug", slugify(e.target.value));
                    }}
                  />
                </label>
                {errs ? <p className="admin__errors">{errs.join(" · ")}</p> : null}
              </div>
              <div className="admin__actions">
                <span>Slot {i + 1}</span>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down">↓</button>
                <button type="button" onClick={() => setRows((rs) => rs.filter((_, n) => n !== i))}>Remove</button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="admin__foot">
        <button type="button" className="btn btn--ghost" onClick={() => setRows((rs) => [...rs, emptyRow()])}>
          Add a product
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            if (confirm("Discard your draft and go back to the published catalogue?")) {
              slugTouched.current.clear();
              setRows(rowsFromRoom(roomIndex));
              setPhotos({});
            }
          }}
        >
          Discard draft
        </button>
      </div>
    </main>
  );
}
