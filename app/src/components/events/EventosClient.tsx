"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { EventItem } from "@/lib/types";

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// La portada va primero, el resto conserva su orden.
function orderedPhotos(ev: EventItem) {
  if (!ev.cover || !ev.photos.includes(ev.cover)) return ev.photos;
  return [ev.cover, ...ev.photos.filter((p) => p !== ev.cover)];
}

export default function EventosClient({ events }: { events: EventItem[] }) {
  const [open, setOpen] = useState<EventItem | null>(null);
  const [index, setIndex] = useState(0);

  const photos = open ? orderedPhotos(open) : [];

  const step = useCallback(
    (d: number) => {
      if (!photos.length) return;
      setIndex((i) => (i + d + photos.length) % photos.length);
    },
    [photos.length]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, step]);

  if (events.length === 0) {
    return (
      <div className="text-center py-16 text-text-muted">
        Todavía no hay eventos publicados. Vuelve pronto.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md2:grid-cols-2 lg:grid-cols-3 gap-5 md2:gap-6">
        {events.map((ev) => {
          const p = orderedPhotos(ev);
          const shown = p.slice(0, 3);
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => {
                setOpen(ev);
                setIndex(0);
              }}
              className="bg-surface border border-border rounded-card overflow-hidden text-left cursor-pointer hover:-translate-y-0.5 hover:shadow-lg transition-all flex flex-col"
              aria-label={`Abrir álbum: ${ev.title}`}
            >
              {shown.length > 0 ? (
                <div
                  className="grid gap-[3px] aspect-[4/3] bg-border"
                  style={{
                    gridTemplateColumns: shown.length === 1 ? "1fr" : "2fr 1fr",
                    gridTemplateRows: shown.length === 1 ? "1fr" : "1fr 1fr",
                  }}
                >
                  {shown.map((url, i) => (
                    <div
                      key={url}
                      className="relative min-w-0 min-h-0"
                      style={i === 0 && shown.length > 1 ? { gridRow: "1 / 3" } : undefined}
                    >
                      <Image src={url} alt="" fill sizes="(max-width: 768px) 66vw, 22vw" className="object-cover" />
                      {i === 2 && p.length > 3 && (
                        <div className="absolute inset-0 bg-text/55 text-white font-display font-extrabold text-xl flex items-center justify-center">
                          +{p.length - 3}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="aspect-[4/3] bg-teal-soft flex items-center justify-center text-text-muted text-sm">
                  Sin fotos
                </div>
              )}
              <div className="p-4 flex flex-col gap-1">
                <h2 className="font-display font-extrabold text-xl leading-tight">{ev.title}</h2>
                <div className="text-sm text-text-muted">
                  {formatDate(ev.event_date)}
                  {ev.place ? ` · ${ev.place}` : ""} · {ev.photos.length} fotos
                </div>
                {ev.description && <p className="text-[15px] text-text-secondary2 mt-1">{ev.description}</p>}
              </div>
            </button>
          );
        })}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col p-4 text-white"
          role="dialog"
          aria-modal="true"
          aria-label={`Álbum: ${open.title}`}
        >
          <div className="flex justify-between items-start gap-3">
            <div>
              <h2 className="font-display font-extrabold text-2xl">{open.title}</h2>
              <div className="text-sm text-white/70">
                {formatDate(open.event_date)}
                {open.place ? ` · ${open.place}` : ""} · {photos.length ? index + 1 : 0} de {photos.length}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="w-10 h-10 rounded-full bg-white/15 text-xl cursor-pointer flex-none"
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-2 my-3">
            <button type="button" onClick={() => step(-1)} className="w-10 h-10 rounded-full bg-white/15 text-2xl cursor-pointer flex-none" aria-label="Anterior">‹</button>
            <div className="relative flex-1 h-full max-w-4xl">
              {photos[index] && (
                <Image src={photos[index]} alt={open.title} fill sizes="90vw" className="object-contain" priority />
              )}
            </div>
            <button type="button" onClick={() => step(1)} className="w-10 h-10 rounded-full bg-white/15 text-2xl cursor-pointer flex-none" aria-label="Siguiente">›</button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 justify-start md2:justify-center">
            {photos.map((url, i) => (
              <button
                key={url}
                type="button"
                onClick={() => setIndex(i)}
                className={`relative w-16 h-16 flex-none rounded-lg overflow-hidden border-2 cursor-pointer ${i === index ? "border-white" : "border-transparent"}`}
                aria-label={`Ver foto ${i + 1}`}
              >
                <Image src={url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
