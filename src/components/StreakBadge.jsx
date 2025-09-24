import React, { useEffect, useState } from "react";
import { onSnapshot, doc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function StreakBadge() {
  const { user } = useAuth();
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (!user?.email) return;
    const ref = doc(db, "users", `${user.email}`);
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.data();
      setStreak(data?.meta?.streakCount || 0);
    });
    return () => unsub();
  }, [user?.email]);

  if (!user?.email) return null;

  return (
    <div className="ml-3 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 font-semibold shadow vfx-glow hidden sm:inline-flex items-center gap-2">
      <span role="img" aria-label="fire">🔥</span>
      <span>{streak} day{streak === 1 ? "" : "s"}</span>
    </div>
  );
}
