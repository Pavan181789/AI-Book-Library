import React, { useEffect, useRef, useState } from "react";
import { collection, addDoc, serverTimestamp, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function ReadingRoom({ bookId }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState([]);
  const listRef = useRef(null);

  useEffect(() => {
    if (!bookId) return;
    const q = query(collection(db, "rooms", String(bookId), "messages"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      const arr = [];
      snap.forEach((d) => arr.push({ id: d.id, ...d.data() }));
      setMsgs(arr);
      setTimeout(() => { listRef.current?.scrollTo({ top: 999999, behavior: "smooth" }); }, 50);
    });
    return () => unsub();
  }, [bookId]);

  const send = async (e) => {
    e.preventDefault();
    if (!user?.email || !text.trim()) return;
    await addDoc(collection(db, "rooms", String(bookId), "messages"), {
      uid: user.email,
      text: text.trim(),
      createdAt: serverTimestamp(),
    });
    setText("");
  };

  return (
    <div className="mt-6 vfx-card p-4 animate-in">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold vfx-underline">Reading Room</h2>
        {!user?.email && <div className="text-primary/80 text-sm">Sign in to chat</div>}
      </div>
      <div ref={listRef} className="mt-3 max-h-64 overflow-y-auto pr-1 space-y-2">
        {msgs.map((m) => (
          <div key={m.id} className={`text-sm ${m.uid === user?.email ? "text-right" : "text-left"}`}>
            <span className={`inline-block px-3 py-2 rounded-xl shadow ${m.uid === user?.email ? "bg-button text-btnText" : "bg-secondary/60 text-primary"}`}>
              {m.text}
            </span>
          </div>
        ))}
        {!msgs.length && <div className="text-primary/80 text-sm">Be the first to say hi 👋</div>}
      </div>
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input className="input flex-1" placeholder="Share your thoughts…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary">Send</button>
      </form>
    </div>
  );
}
