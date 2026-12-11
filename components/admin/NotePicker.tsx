"use client";

import { useMemo, useState } from "react";
import { parseNotes } from "@/lib/notes";

export default function NotePicker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (next: string) => void;
}) {
  const selected = useMemo(() => parseNotes(value), [value]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [custom, setCustom] = useState("");

  function commit(next: string[]) {
    onChange(Array.from(new Set(next)).join(", "));
  }

  function toggle(note: string) {
    commit(selected.includes(note) ? selected.filter((n) => n !== note) : [...selected, note]);
  }

  function addCustom() {
    const note = custom.trim();
    if (!note) return;
    commit([...selected, note]);
    setCustom("");
  }

  const merged = useMemo(() => Array.from(new Set([...options, ...selected])), [options, selected]);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? merged.filter((n) => n.toLowerCase().includes(needle)) : merged;
  }, [merged, query]);
  const allFilteredSelected = filtered.length > 0 && filtered.every((note) => selected.includes(note));

  function toggleAllFiltered() {
    if (allFilteredSelected) {
      commit(selected.filter((note) => !filtered.includes(note)));
    } else {
      commit([...selected, ...filtered]);
    }
  }

  return (
    <div className="rounded bg-surface-container-low p-space-sm space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <label className="font-label-sm text-label-sm text-on-surface truncate">{label}</label>
          <span className="shrink-0 rounded-full bg-surface-container px-1.5 py-0.5 font-label-caps text-[9px] text-on-surface-variant">
            {selected.length} ta
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {selected.length > 0 ? (
            <button type="button" onClick={() => commit([])} className="font-label-sm text-label-sm text-outline hover:text-error">
              Tozalash
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="font-label-sm text-label-sm text-primary flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">{open ? "expand_less" : "science"}</span>
            {open ? "Yopish" : "Molekula tanlash"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 min-h-7">
        {selected.length === 0 ? (
          <span className="font-label-sm text-label-sm text-outline">Hali tanlanmagan</span>
        ) : (
          selected.map((note) => (
            <span key={note} className="inline-flex items-center gap-1 bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full font-label-sm text-label-sm">
              {note}
              <button type="button" aria-label={`${note} olib tashlash`} onClick={() => toggle(note)} className="text-on-secondary-container/70 hover:text-on-secondary-container">
                ×
              </button>
            </span>
          ))
        )}
      </div>

      {open ? (
        <div className="border border-outline-variant/40 rounded p-2 space-y-2 bg-surface-container-lowest">
          <div className="flex items-center gap-1">
            <input
              className="flex-1 min-w-0 bg-surface-container-low px-2 py-1.5 rounded font-label-sm text-label-sm focus:outline-none"
              placeholder="Molekula qidirish..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="button"
              onClick={toggleAllFiltered}
              className="shrink-0 px-2 py-1.5 rounded bg-surface-container font-label-sm text-label-sm text-on-surface hover:bg-surface-container-high"
            >
              {allFilteredSelected ? "Olib tashlash" : "Barchasi"}
            </button>
          </div>
          <div className="max-h-40 overflow-y-auto flex flex-wrap gap-1">
            {filtered.map((note) => {
              const active = selected.includes(note);
              return (
                <button
                  key={note}
                  type="button"
                  onClick={() => toggle(note)}
                  className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm border transition-colors ${
                    active ? "bg-primary text-on-primary border-primary" : "bg-surface-container-lowest text-on-surface-variant border-outline-variant/50 hover:border-primary"
                  }`}
                >
                  {note}
                </button>
              );
            })}
            {filtered.length === 0 ? <span className="font-label-sm text-label-sm text-outline">Topilmadi — pastdan o&apos;zingiz yozing.</span> : null}
          </div>
          <p className="font-label-sm text-[10px] text-outline">Tahrirlashda mavjud notalar avtomatik belgilanadi.</p>
        </div>
      ) : null}

      <div className="flex gap-1">
        <input
          className="flex-1 bg-surface-container-lowest px-2 py-1.5 rounded font-label-sm text-label-sm focus:outline-none"
          placeholder="Boshqa molekula yozish..."
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
        />
        <button type="button" onClick={addCustom} className="px-2 py-1.5 rounded bg-surface-container font-label-sm text-label-sm text-on-surface">
          Qo&apos;shish
        </button>
      </div>
    </div>
  );
}
