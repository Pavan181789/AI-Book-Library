import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { Link } from "react-router-dom";

export default function Trail() {
  const { user } = useAuth();
  const [readList, setReadList] = useState([]);

  useEffect(() => {
    if (!user?.email) return;
    const ref = doc(db, "users", `${user.email}`);
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.data() || {};
      setReadList((data.readList || []).slice());
    });
    return () => unsub();
  }, [user?.email]);

  const items = useMemo(() => {
    return [...readList]
      .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0))
      .slice(0, 100);
  }, [readList]);

  if (!user?.email) {
    return <div className="rounded-div my-6 p-4">Sign in to view your reading trail.</div>;
  }

  return (
    <div className="rounded-div my-6 p-4">
      <h1 className="text-2xl font-extrabold gradient-text">Reading Trail</h1>
      <div className="mt-6 relative">
        <div className="absolute left-4 top-0 bottom-0 w-1 bg-secondary rounded" />
        <div className="space-y-6 ml-10">
          {items.map((b, i) => (
            <div key={`${b.id}-${i}`} className="relative">
              <div className="absolute -left-7 top-1.5 w-4 h-4 rounded-full bg-button shadow" />
              <Link to={`/book/${b.id}`} className="vfx-card p-3 flex items-center gap-3">
                {b.image ? (
                  <img src={b.image} alt={b.title} className="w-12 h-16 object-cover rounded shadow" />
                ) : (
                  <div className="w-12 h-16 rounded skeleton" />
                )}
                <div>
                  <div className="font-semibold">{b.title}</div>
                  <div className="text-sm text-primary/80">{Array.isArray(b.authors) ? b.authors.join(", ") : b.authors}</div>
                  {b.addedAt && (
                    <div className="text-xs text-primary/60 mt-1">Added {new Date(b.addedAt).toLocaleDateString()}</div>
                  )}
                </div>
              </Link>
            </div>
          ))}
          {!items.length && <div className="text-primary/80">Your trail is empty. Save some books to build your timeline.</div>}
        </div>
      </div>
    </div>
  );
}
