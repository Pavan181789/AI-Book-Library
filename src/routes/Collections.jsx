import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";

export default function Collections({ books = [] }) {
  const [active, setActive] = useState("cozy");

  const sets = useMemo(() => {
    const cozy = books.filter((b) => (b.genres || "").toLowerCase().includes("romance") || (b.description || "").toLowerCase().includes("cozy")).slice(0, 12);
    const short = books.filter((b) => (b.num_pages || 9999) < 200).slice(0, 12);
    const classics = books.filter((b) => (b.rating || 0) > 4.2).slice(0, 12);
    return { cozy, short, classics };
  }, [books]);

  const current = active === "cozy" ? sets.cozy : active === "short" ? sets.short : sets.classics;

  return (
    <div className="rounded-div my-6 p-4">
      <h1 className="text-2xl font-extrabold gradient-text">Smart Collections</h1>
      <div className="mt-4 flex gap-2">
        <button onClick={() => setActive("cozy")} className={`btn-outline ${active === "cozy" ? "border-accent" : ""}`}>Rainy Day Cozy</button>
        <button onClick={() => setActive("short")} className={`btn-outline ${active === "short" ? "border-accent" : ""}`}>&lt; 200 pages</button>
        <button onClick={() => setActive("classics")} className={`btn-outline ${active === "classics" ? "border-accent" : ""}`}>Highly Rated</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-6">
        {current.map((b) => (
          <Link key={b.id} to={`/book/${b.id}`} className="vfx-card p-2 hover-float">
            <img src={b.image_url} alt={b.title} className="w-full h-48 object-cover rounded-lg shadow" />
            <div className="mt-2 text-sm font-semibold line-clamp-2">{b.title}</div>
            <div className="text-xs text-primary/80 line-clamp-1">{b.authors}</div>
          </Link>
        ))}
        {!current.length && <div className="text-primary/80">No books available for this collection.</div>}
      </div>
    </div>
  );
}
