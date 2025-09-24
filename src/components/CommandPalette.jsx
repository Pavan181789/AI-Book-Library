import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CommandPalette({ books = [] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e) => {
      const meta = e.ctrlKey || e.metaKey;
      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowDown") setIdx((i) => Math.min(i + 1, 9));
      if (e.key === "ArrowUp") setIdx((i) => Math.max(i - 1, 0));
      if (e.key === "Enter") {
        e.preventDefault();
        const item = results[idx];
        if (item) {
          setOpen(false);
          navigate(`/book/${item.id}`);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return books.slice(0, 10);
    return books
      .filter((b) =>
        (b.title || "").toLowerCase().includes(s) || (b.authors || "").toLowerCase().includes(s)
      )
      .slice(0, 10);
  }, [q, books]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center pt-24">
      <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <div className="relative w-[92vw] max-w-xl card-glass p-3 animate-in">
        <input
          autoFocus
          className="input"
          placeholder="Search books or authors…"
          value={q}
          onChange={(e) => {
            setIdx(0);
            setQ(e.target.value);
          }}
        />
        <ul className="mt-3 divide-y divide-secondary max-h-80 overflow-y-auto">
          {results.map((b, i) => (
            <li
              key={b.id}
              onClick={() => {
                navigate(`/book/${b.id}`);
                setOpen(false);
              }}
              className={`p-3 cursor-pointer ${i === idx ? "bg-secondary/60" : ""}`}
            >
              <div className="flex items-center gap-3">
                {b.image_url ? (
                  <img src={b.image_url} alt={b.title} className="w-8 h-12 object-cover rounded shadow" />
                ) : (
                  <div className="w-8 h-12 rounded skeleton" />
                )}
                <div className="text-left">
                  <div className="font-semibold">{b.title}</div>
                  <div className="text-sm text-primary/80">{b.authors}</div>
                </div>
              </div>
            </li>
          ))}
          {!results.length && <li className="p-3 text-center text-primary/80">No results</li>}
        </ul>
      </div>
    </div>
  );
}
