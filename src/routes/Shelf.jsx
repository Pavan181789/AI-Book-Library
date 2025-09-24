import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { Link } from "react-router-dom";

export default function Shelf() {
  const { user } = useAuth();
  const [readList, setReadList] = useState([]);

  useEffect(() => {
    if (!user?.email) return;
    const ref = doc(db, "users", `${user.email}`);
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.data() || {};
      setReadList(data.readList || []);
    });
    return () => unsub();
  }, [user?.email]);

  return (
    <div className="rounded-div my-6 p-4">
      <div className="flex items-end justify-between mb-4">
        <h1 className="text-2xl font-extrabold gradient-text">Your 3D Shelf</h1>
        <p className="text-primary/80 text-sm">Drag horizontally to browse</p>
      </div>
      {!user?.email && (
        <p className="text-primary/80">Sign in to view your shelf.</p>
      )}
      <div
        className="relative overflow-x-auto py-6"
        style={{ perspective: 1000 }}
      >
        <div
          className="flex gap-6 px-4"
          style={{ transformStyle: "preserve-3d" }}
        >
          {readList.map((b) => (
            <Link to={`/book/${b.id}`} key={b.id} className="group inline-block">
              <div
                className="w-40 h-60 rounded-xl shadow-xl vfx-glow relative"
                style={{
                  transform: "rotateY(-12deg) translateZ(0)",
                  transition: "transform 300ms ease, box-shadow 300ms ease",
                }}
              >
                <img
                  src={b.image}
                  alt={b.title}
                  className="w-full h-full object-cover rounded-xl"
                />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition" />
                <div className="absolute bottom-2 left-2 right-2 text-xs text-white opacity-0 group-hover:opacity-100 transition">
                  <div className="font-bold line-clamp-2">{b.title}</div>
                  <div className="text-white/80 line-clamp-1">{Array.isArray(b.authors) ? b.authors.join(", ") : b.authors}</div>
                </div>
              </div>
              <style>{`.group:hover div{ transform: rotateY(0deg) translateZ(20px); }`}</style>
            </Link>
          ))}
          {readList.length === 0 && (
            <div className="text-primary/80">Your shelf is empty. Save some books!</div>
          )}
        </div>
      </div>
    </div>
  );
}
