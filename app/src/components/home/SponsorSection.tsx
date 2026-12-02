"use client";

import { useDonateModal } from "@/components/donate/DonateModalContext";
import { SPONSOR_OPTIONS } from "@/lib/content";

const ICON_PATHS: Record<string, React.ReactNode> = {
  food: (
    <>
      <path d="M3 11h18l-1.5 8h-15z" />
      <path d="M6 11c0-3 2.5-5 6-5s6 2 6 5" />
      <circle cx="12" cy="15" r="1.2" />
    </>
  ),
  home: (
    <>
      <path d="M4 11l8-7 8 7v9H4z" />
      <path d="M12 17c-2-1.5-3-2.5-3-3.8a1.7 1.7 0 013-1c.5-.7 3-.6 3 1 0 1.3-1 2.3-3 3.8z" />
    </>
  ),
  paw: (
    <>
      <ellipse cx="12" cy="15" rx="4.5" ry="3.8" />
      <circle cx="6" cy="10" r="1.6" />
      <circle cx="10" cy="6.5" r="1.6" />
      <circle cx="14" cy="6.5" r="1.6" />
      <circle cx="18" cy="10" r="1.6" />
    </>
  ),
  vaccine: <path d="M15 4l5 5M13 6l5 5-8 8-5-5zM9 16l-5 5M11 12l2 2" />,
  worm: <path d="M5 18c4 1 5-3 8-3s4 3 7 2M5 12c3 1 5-2 7-2s4 2 7 1M5 6c3 0 4-2 7-2" />,
  heart: <path d="M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0112 7a4.5 4.5 0 019 1.5c0 3-2 6.5-9 11.5z" />,
};

export default function SponsorSection() {
  const { openDonate } = useDonateModal();

  return (
    <section id="apadrina" className="max-w-content mx-auto px-5 py-12 md2:py-16">
      <div className="bg-surface border border-border rounded-card shadow-card p-8 md2:p-14 grid grid-cols-1 md2:grid-cols-[5fr_6fr] gap-8 md2:gap-14 items-center">
        {/* Intro */}
        <div>
          <div className="inline-block bg-purple-soft text-purple-dark font-display font-extrabold text-sm px-4 py-2 rounded-pill mb-4">
            Apadrina
          </div>
          <h2 className="font-display font-extrabold text-3xl md2:text-5xl md2:leading-[1.08] text-text">
            Opciones de apadrinamiento
          </h2>
          <p className="text-text-secondary2 text-lg md2:text-xl leading-relaxed mt-4">
            Si no puedes adoptar, puedes ayudar a un peludito a salir adelante. Elige a qué quieres
            aportar; <b style={{ color: "#EF9BB4" }}>cada donación, grande o pequeña,</b> nos ayuda
            a seguir rescatando.
          </p>
          <button
            onClick={() => openDonate("__apadrina__", "", 200)}
            className="mt-7 w-full md2:w-auto bg-teal hover:bg-teal-dark text-white font-display font-extrabold text-xl px-9 py-3.5 rounded-pill transition-colors cursor-pointer"
          >
            Quiero apadrinar ♥
          </button>
          <p className="text-text-muted text-base mt-3">
            Te mostramos las cuentas para tu transferencia o depósito.
          </p>
        </div>

        {/* Price list */}
        <div className="bg-bg border border-border rounded-[18px] px-4 md2:px-7 py-2">
          {SPONSOR_OPTIONS.map((o, i) => (
            <div
              key={o.label}
              className={`grid grid-cols-[48px_minmax(0,1fr)_auto] sm2:grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 sm2:gap-5 py-4 sm2:py-5 ${
                i > 0 ? "border-t border-dashed border-border" : ""
              }`}
            >
              <div
                className="w-12 h-12 sm2:w-16 sm2:h-16 rounded-full grid place-items-center"
                style={{ background: o.bg, color: o.color }}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6 sm2:w-8 sm2:h-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {ICON_PATHS[o.icon]}
                </svg>
              </div>
              <h3 className="font-display font-extrabold text-lg sm2:text-xl leading-tight text-text">{o.label}</h3>
              <div
                className="text-right font-display font-extrabold text-xl sm2:text-[28px] leading-none whitespace-nowrap tabular-nums"
                style={{ color: o.color }}
              >
                {o.price}
                {o.unit && (
                  <small className="block font-body font-bold text-sm text-text-muted mt-1">{o.unit}</small>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
