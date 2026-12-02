"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import type { EventItem } from "@/lib/types";

const BUCKET = "event-photos";
const MAX_PHOTOS = 30;
const inputCls =
  "w-full border border-border rounded-row px-3.5 py-2.5 focus:outline-none focus:border-teal";
const smallInputCls =
  "border border-border rounded-row px-2.5 py-2 text-sm focus:outline-none focus:border-teal";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Reduce la foto a máximo 1920px por lado y la guarda como JPEG para que suba rápido.
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

async function uploadPhoto(original: File): Promise<string> {
  const supabase = createClient();
  const file = await shrink(original);
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || "jpg"}`;
  const { data, error } = await supabase.storage.from(BUCKET).upload(path, file);
  if (error) throw new Error(`No se pudo subir ${file.name}: ${error.message}`);
  return supabase.storage.from(BUCKET).getPublicUrl(data.path).data.publicUrl;
}

// Borra del bucket los archivos que correspondan a estas URLs públicas.
async function removeFromStorage(urls: string[]) {
  const marker = `/${BUCKET}/`;
  const paths = urls
    .map((u) => (u.includes(marker) ? decodeURIComponent(u.split(marker)[1].split("?")[0]) : ""))
    .filter(Boolean);
  if (paths.length) await createClient().storage.from(BUCKET).remove(paths);
}

interface LocalPhoto {
  file: File;
  preview: string;
}

const toLocal = (files: File[]): LocalPhoto[] =>
  files.map((file) => ({ file, preview: URL.createObjectURL(file) }));

export default function EventAdmin() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    createClient()
      .from("events")
      .select("*")
      .order("event_date", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data, error: err }) => {
        if (cancelled) return;
        if (err) setError(`No se pudieron cargar los eventos: ${err.message}`);
        setEvents((data || []) as EventItem[]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-row p-3 text-sm text-red-700">{error}</div>
      )}
      <EventForm
        onCreated={(ev) =>
          setEvents((prev) => [ev, ...prev].sort((a, b) => b.event_date.localeCompare(a.event_date)))
        }
      />
      <EventList
        events={events}
        loading={loading}
        onUpdated={(ev) => setEvents((prev) => prev.map((e) => (e.id === ev.id ? ev : e)))}
        onDeleted={(id) => setEvents((prev) => prev.filter((e) => e.id !== id))}
      />
    </div>
  );
}

function PhotoPicker({ onFiles, disabled }: { onFiles: (files: File[]) => void; disabled?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const pick = (list: FileList | null) => {
    if (!list) return;
    onFiles(Array.from(list).filter((f) => f.type.startsWith("image/")));
  };
  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !disabled && ref.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            ref.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!disabled) pick(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed border-teal rounded-row py-6 px-4 text-center font-bold text-teal-dark ${over ? "bg-teal/20" : "bg-teal-soft"} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        Arrastra las fotos aquí o toca para elegirlas
        <div className="font-normal text-sm text-text-secondary2">
          JPG o PNG, hasta {MAX_PHOTOS} fotos por evento
        </div>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          pick(e.target.files);
          e.target.value = "";
        }}
      />
    </>
  );
}

function EventForm({ onCreated }: { onCreated: (ev: EventItem) => void }) {
  const [form, setForm] = useState({ title: "", event_date: today(), place: "", description: "" });
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [cover, setCover] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const addFiles = (files: File[]) => {
    setPhotos((prev) => [...prev, ...toLocal(files)].slice(0, MAX_PHOTOS));
  };

  const removePhoto = (i: number) => {
    URL.revokeObjectURL(photos[i].preview);
    setPhotos((prev) => prev.filter((_, idx) => idx !== i));
    setCover((c) => (i === c ? 0 : i < c ? c - 1 : c));
  };

  const reset = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.preview));
    setPhotos([]);
    setCover(0);
    setForm({ title: "", event_date: today(), place: "", description: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);
    const uploaded: string[] = [];
    try {
      if (!form.title.trim()) throw new Error("El nombre del evento es requerido");
      for (const p of photos) uploaded.push(await uploadPhoto(p.file));

      const { data, error: insertError } = await createClient()
        .from("events")
        .insert([
          {
            title: form.title.trim(),
            event_date: form.event_date,
            place: form.place.trim(),
            description: form.description.trim(),
            photos: uploaded,
            cover: uploaded[cover] ?? uploaded[0] ?? null,
          },
        ])
        .select()
        .single();
      if (insertError) throw insertError;

      onCreated(data as EventItem);
      reset();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      // Si falló el guardado, no dejar fotos huérfanas en el bucket.
      if (uploaded.length) await removeFromStorage(uploaded);
      setError(err instanceof Error ? err.message : "Error al crear el evento");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface border border-border rounded-card p-6">
      <h2 className="font-display font-extrabold text-2xl text-text mb-6">Publicar nuevo evento</h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md2:grid-cols-2 gap-5">
          <div className="md2:col-span-2">
            <label htmlFor="ev-title" className="block font-bold text-sm text-text mb-1.5">
              Nombre *
            </label>
            <input
              id="ev-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Jornada de adopción en el parque"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="ev-date" className="block font-bold text-sm text-text mb-1.5">
              Fecha *
            </label>
            <input
              id="ev-date"
              type="date"
              required
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="ev-place" className="block font-bold text-sm text-text mb-1.5">
              Lugar
            </label>
            <input
              id="ev-place"
              type="text"
              value={form.place}
              onChange={(e) => setForm({ ...form, place: e.target.value })}
              placeholder="Querétaro"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label htmlFor="ev-desc" className="block font-bold text-sm text-text mb-1.5">
            Descripción
          </label>
          <textarea
            id="ev-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Cuenta qué pasó en el evento..."
            className={inputCls}
          />
        </div>

        <div>
          <span className="block font-bold text-sm text-text mb-1.5">Fotos</span>
          <PhotoPicker onFiles={addFiles} disabled={photos.length >= MAX_PHOTOS} />
          {photos.length > 0 && (
            <>
              <p className="text-xs text-text-muted mt-2">
                {photos.length} foto(s). La marcada como portada se muestra primero.
              </p>
              <div className="grid grid-cols-3 md2:grid-cols-6 gap-2 mt-2">
                {photos.map((p, i) => (
                  <div
                    key={p.preview}
                    className={`relative aspect-square rounded-row overflow-hidden border-2 ${i === cover ? "border-orange" : "border-border"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.preview} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(i)}
                      aria-label="Quitar foto"
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-text/75 text-white text-xs cursor-pointer"
                    >
                      ✕
                    </button>
                    <button
                      type="button"
                      onClick={() => setCover(i)}
                      className={`absolute left-1 bottom-1 rounded-pill text-[11px] font-extrabold px-2 py-0.5 cursor-pointer ${i === cover ? "bg-orange text-white" : "bg-surface/90 text-text-secondary2"}`}
                    >
                      {i === cover ? "★ Portada" : "Portada"}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-row p-3 text-sm text-red-700">{error}</div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-row p-3 text-sm text-green-700">
            ✓ Evento publicado
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal text-white font-display font-extrabold py-3 rounded-pill hover:bg-teal-dark transition-colors disabled:opacity-50 cursor-pointer"
        >
          {loading ? `Subiendo ${photos.length} foto(s)...` : "Publicar evento"}
        </button>
      </form>
    </div>
  );
}

function EventList({
  events,
  loading,
  onUpdated,
  onDeleted,
}: {
  events: EventItem[];
  loading: boolean;
  onUpdated: (ev: EventItem) => void;
  onDeleted: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", event_date: "", place: "", description: "" });
  const [photos, setPhotos] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<LocalPhoto[]>([]);
  const [cover, setCover] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const startEdit = (ev: EventItem) => {
    setEditingId(ev.id);
    setForm({ title: ev.title, event_date: ev.event_date, place: ev.place, description: ev.description });
    setPhotos(ev.photos);
    setCover(ev.cover);
    setRemoved([]);
    setNewFiles([]);
  };

  const cancelEdit = () => {
    newFiles.forEach((p) => URL.revokeObjectURL(p.preview));
    setEditingId(null);
  };

  const handleDelete = async (ev: EventItem) => {
    if (!confirm(`¿Eliminar "${ev.title}" y sus ${ev.photos.length} fotos?`)) return;
    setBusy(ev.id);
    try {
      const { error } = await createClient().from("events").delete().eq("id", ev.id);
      if (error) throw error;
      await removeFromStorage(ev.photos);
      onDeleted(ev.id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al eliminar");
    } finally {
      setBusy(null);
    }
  };

  const handleSave = async (ev: EventItem) => {
    if (!form.title.trim()) {
      alert("El nombre del evento es requerido");
      return;
    }
    setBusy(ev.id);
    const uploaded: string[] = [];
    try {
      for (const p of newFiles) uploaded.push(await uploadPhoto(p.file));
      const finalPhotos = [...photos, ...uploaded];
      const finalCover = cover && finalPhotos.includes(cover) ? cover : (finalPhotos[0] ?? null);

      const { data, error } = await createClient()
        .from("events")
        .update({
          title: form.title.trim(),
          event_date: form.event_date,
          place: form.place.trim(),
          description: form.description.trim(),
          photos: finalPhotos,
          cover: finalCover,
        })
        .eq("id", ev.id)
        .select()
        .single();
      if (error) throw error;

      // Solo se borran del bucket después de guardar con éxito.
      await removeFromStorage(removed);
      newFiles.forEach((p) => URL.revokeObjectURL(p.preview));
      onUpdated(data as EventItem);
      setEditingId(null);
    } catch (err) {
      if (uploaded.length) await removeFromStorage(uploaded);
      alert(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="bg-surface border border-border rounded-card p-6">
      <h2 className="font-display font-extrabold text-2xl text-text mb-6">
        Eventos publicados ({events.length})
      </h2>

      {loading ? (
        <p className="text-text-muted">Cargando...</p>
      ) : events.length === 0 ? (
        <p className="text-center py-8 text-text-muted">No hay eventos publicados aún.</p>
      ) : (
        <div className="space-y-4">
          {events.map((ev) => (
            <div key={ev.id} className="border border-border rounded-row p-4">
              {editingId === ev.id ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md2:grid-cols-2 gap-3">
                    <input
                      aria-label="Nombre"
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className={`md2:col-span-2 ${smallInputCls}`}
                    />
                    <input
                      aria-label="Fecha"
                      type="date"
                      value={form.event_date}
                      onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                      className={smallInputCls}
                    />
                    <input
                      aria-label="Lugar"
                      type="text"
                      value={form.place}
                      onChange={(e) => setForm({ ...form, place: e.target.value })}
                      placeholder="Lugar"
                      className={smallInputCls}
                    />
                  </div>
                  <textarea
                    aria-label="Descripción"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className={`w-full ${smallInputCls}`}
                  />

                  <div className="grid grid-cols-3 md2:grid-cols-6 gap-2">
                    {photos.map((url) => (
                      <div
                        key={url}
                        className={`relative aspect-square rounded-row overflow-hidden border-2 ${url === cover ? "border-orange" : "border-border"}`}
                      >
                        <Image src={url} alt="" fill sizes="120px" className="object-cover" />
                        <button
                          type="button"
                          aria-label="Quitar foto"
                          onClick={() => {
                            setPhotos(photos.filter((p) => p !== url));
                            setRemoved([...removed, url]);
                          }}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-text/75 text-white text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                        <button
                          type="button"
                          onClick={() => setCover(url)}
                          className={`absolute left-1 bottom-1 rounded-pill text-[11px] font-extrabold px-2 py-0.5 cursor-pointer ${url === cover ? "bg-orange text-white" : "bg-surface/90 text-text-secondary2"}`}
                        >
                          {url === cover ? "★ Portada" : "Portada"}
                        </button>
                      </div>
                    ))}
                    {newFiles.map((p, i) => (
                      <div key={p.preview} className="relative aspect-square rounded-row overflow-hidden border-2 border-teal">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.preview} alt="" className="w-full h-full object-cover" />
                        <span className="absolute left-1 bottom-1 rounded-pill text-[11px] font-extrabold px-2 py-0.5 bg-teal text-white">
                          Nueva
                        </span>
                        <button
                          type="button"
                          aria-label="Quitar foto"
                          onClick={() => {
                            URL.revokeObjectURL(p.preview);
                            setNewFiles(newFiles.filter((_, idx) => idx !== i));
                          }}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-text/75 text-white text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>

                  <PhotoPicker
                    disabled={photos.length + newFiles.length >= MAX_PHOTOS}
                    onFiles={(files) =>
                      setNewFiles((prev) => [...prev, ...toLocal(files)].slice(0, MAX_PHOTOS - photos.length))
                    }
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSave(ev)}
                      disabled={busy === ev.id}
                      className="flex-1 bg-green text-white font-bold py-2 rounded-pill hover:opacity-90 cursor-pointer disabled:opacity-50"
                    >
                      {busy === ev.id ? "Guardando..." : "Guardar"}
                    </button>
                    <button
                      onClick={cancelEdit}
                      disabled={busy === ev.id}
                      className="flex-1 border border-border rounded-pill font-bold py-2 hover:bg-surface cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-4 items-start">
                  {(ev.cover || ev.photos[0]) && (
                    <div className="relative w-20 h-20 rounded-row overflow-hidden flex-shrink-0">
                      <Image src={(ev.cover || ev.photos[0]) as string} alt={ev.title} fill sizes="80px" className="object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-extrabold text-base text-teal">{ev.title}</h3>
                    <p className="text-xs text-text-muted mt-1">
                      {formatDate(ev.event_date)}
                      {ev.place ? ` • ${ev.place}` : ""} • {ev.photos.length} fotos
                    </p>
                  </div>
                  <button
                    onClick={() => startEdit(ev)}
                    className="font-bold text-sm px-3 py-1.5 border border-border rounded-pill hover:bg-surface cursor-pointer flex-shrink-0"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(ev)}
                    disabled={busy === ev.id}
                    className="font-bold text-sm px-3 py-1.5 border border-red-200 text-red-700 rounded-pill hover:bg-red-50 cursor-pointer flex-shrink-0 disabled:opacity-50"
                  >
                    {busy === ev.id ? "..." : "Borrar"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
