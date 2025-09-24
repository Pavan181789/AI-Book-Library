import React, { useState, useEffect } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { arrayUnion, doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";

export const BookItem = ({ book, userData }) => {
  const [savedBook, setSavedBook] = useState(false);
  const { user } = useAuth();
  const bookPath = doc(db, "users", `${user?.email}`);

  const saveBook = async () => {
    if (user?.email) {
      setSavedBook(true);
      // Update read list with timestamp
      await updateDoc(bookPath, {
        readList: arrayUnion({
          id: book.id,
          title: book.title,
          image: book.image_url,
          authors: book.authors,
          addedAt: Date.now(),
        }),
      });

      // Basic streak tracking in user meta
      try {
        const snap = await getDoc(bookPath);
        const data = snap.data() || {};
        const meta = data.meta || {};
        const today = new Date();
        today.setHours(0,0,0,0);
        const last = meta.lastActive ? new Date(meta.lastActive) : null;
        if (last) last.setHours(0,0,0,0);

        let streak = meta.streakCount || 0;
        if (!last) {
          streak = 1;
        } else {
          const diffDays = Math.round((today - last) / (1000*60*60*24));
          if (diffDays === 0) {
            // same day, keep streak
          } else if (diffDays === 1) {
            streak = streak + 1;
          } else if (diffDays > 1) {
            streak = 1; // reset
          }
        }

        // Badge unlocks
        const currentReadCount = (data.readList?.length || 0) + 1;
        const badges = new Set([...(meta.badges || [])]);
        if (streak >= 3) badges.add('🔥 3-day Streak');
        if (streak >= 7) badges.add('🏆 7-day Streak');
        if (currentReadCount >= 10) badges.add('📚 10 Books Saved');

        await updateDoc(bookPath, {
          meta: {
            ...(data.meta || {}),
            lastActive: new Date().toISOString(),
            streakCount: streak,
            badges: Array.from(badges),
          },
        });
      } catch (e) {
        // non-fatal
      }
    } else {
      alert("Please sign in to save a book to your read list");
    }
  };

  // console.log(user);

  useEffect(() => {
    // console.log(userData, book);

    if (userData?.readList?.some((item) => item.id === book.id)) {
      setSavedBook(true);
    }
  }, [userData, book.id]);
  // if readlist has usr.book.id, color keeps red, in Search page
  return (
    <tr className="h-[80px] border-b overflow-hidden animate-in row-vfx">
      <td onClick={saveBook} className="cursor-pointer pl-2 td-cell">
        {savedBook ? (
          <FaHeart className="text-red-500 text-xl drop-shadow-sm transition-transform hover:scale-110" />
        ) : (
          <FaRegHeart className="text-emerald-400 text-xl transition-transform hover:scale-110" />
        )}
      </td>
      <td className="font-semibold text-primary/80 td-cell">{book.id}</td>
      <td className="td-cell">
        <Link to={`/book/${book.id}`}>
          <div>
            <img
              className="flex-auto w-40 md:w-48 lg:w-56 p-2 rounded-lg shadow-md hover:shadow-xl hover:scale-[1.03] transition duration-300 vfx-glow"
              src={book?.image_url}
              alt={book.title}
            />
          </div>
        </Link>
      </td>
      <td className="font-medium td-cell">{book.title}</td>
      <td className="text-primary/80 td-cell">{book.authors}</td>
      <td className="hidden md:table-cell td-cell">
        {book.rating > 4 ? (
          <span className="inline-block min-w-[3rem] px-2 py-1 rounded-full bg-emerald-500/10 text-green-400 font-semibold">
            {book.rating}
          </span>
        ) : (
          <span className="inline-block min-w-[3rem] px-2 py-1 rounded-full bg-red-500/10 text-red-400 font-semibold">
            {book.rating}
          </span>
        )}
      </td>
    </tr>
  );
};

