import { onSnapshot, doc } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { BookItem } from "./BookItem";
import ReactPaginate from "react-paginate";

export const BookSearch = ({ books }) => {
  const { user } = useAuth();
  const canvasRef = useRef(null);

  const [searchText, setSearchText] = React.useState("");
  const [offset, setOffset] = useState(0);
  const [userData, setUserData] = useState();
  const number = 8;

  useEffect(() => {
    onSnapshot(doc(db, "users", `${user?.email}`), (doc) => {
      setUserData(doc.data());
    });
  }, [user?.email]);

  // Ambient particles
  useEffect(() => {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let w = canvas.width = canvas.offsetWidth;
    let h = canvas.height = 120;
    const particles = Array.from({ length: 24 }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.5,
      vx: -0.2 + Math.random() * 0.4,
      vy: -0.1 + Math.random() * 0.2,
      a: 0.2 + Math.random() * 0.4,
    }));
    const draw = () => {
      ctx.clearRect(0,0,w,h);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -5) p.x = w + 5; if (p.x > w+5) p.x = -5;
        if (p.y < -5) p.y = h + 5; if (p.y > h+5) p.y = -5;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r*6);
        grad.addColorStop(0, `rgba(56,189,248,${p.a})`);
        grad.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r*6, 0, Math.PI*2);
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { w = canvas.width = canvas.offsetWidth; };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);

  const handlePageClick = (event) => {
    const newOffset = (event.selected * number) % books.length;
    console.log(
      `User requested page number ${event.selected}, which is offset ${newOffset}`
    );
    setOffset(newOffset);
  };

  return (
    <div className="rounded-div my-4">
      <div className="relative flex flex-col md:flex-row justify-between pt-4 pb-6 text-center md:text-right animated-gradient-bg rounded-2xl overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-[120px] pointer-events-none opacity-70" />
        <h1 className="text-2xl font-extrabold my-2 gradient-text animate-in">Search Books</h1>
        <form>
          <input
            onChange={(e) => setSearchText(e.target.value)}
            className="input vfx-glow"
            type="text"
            placeholder="Search a book by title"
          />
        </form>
      </div>

      <div className="table-wrap vfx-card animate-in">
        <table className="table-base">
          <thead>
            <tr className="border-b thead-sticky">
              <th className="th-cell"></th>
              <th className="th-cell vfx-underline">ID</th>
              <th className="th-cell vfx-underline">Book Image</th>
              <th className="th-cell vfx-underline">Book Title</th>
              <th className="th-cell vfx-underline">Authors</th>
              <th className="th-cell hidden md:table-cell vfx-underline">Rating</th>
            </tr>
          </thead>

          <tbody className="tbody-zebra">
          {books && books.length > 0 ? (
            books
              .filter((value, index) => {
                if (!(index >= offset && index < offset + number)) return false;

                if (searchText === "") {
                  return value;
                } else if (
                  value.title.toLowerCase().includes(searchText.toLowerCase())
                ) {
                  return value;
                }
              })
              .map((book) => (
                <BookItem key={book.id} book={book} userData={userData} />
              ))
          ) : (
            Array.from({ length: number }).map((_, i) => (
              <tr key={i} className="h-[80px] border-b">
                <td className="pl-2">
                  <div className="w-5 h-5 rounded-full skeleton" />
                </td>
                <td>
                  <div className="w-10 h-4 rounded-md skeleton mx-auto" />
                </td>
                <td>
                  <div className="w-40 md:w-48 lg:w-56 h-24 rounded-lg skeleton mx-auto" />
                </td>
                <td>
                  <div className="w-40 h-4 rounded-md skeleton mx-auto" />
                </td>
                <td>
                  <div className="w-32 h-4 rounded-md skeleton mx-auto" />
                </td>
                <td className="hidden md:table-cell">
                  <div className="w-10 h-4 rounded-md skeleton mx-auto" />
                </td>
              </tr>
            ))
          )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-center py-6">
        <ReactPaginate
          breakLabel="..."
          nextLabel=">"
          previousLabel="<"
          onPageChange={handlePageClick}
          pageRangeDisplayed={5}
          pageCount={Math.ceil((books?.length || 0) / number) || 1}
          renderOnZeroPageCount={null}
          containerClassName="flex items-center gap-2"
          pageClassName=""
          pageLinkClassName="px-3 py-1 rounded-full bg-secondary/60 hover:bg-secondary text-primary transition hover-float vfx-glow"
          previousLinkClassName="px-3 py-1 rounded-full bg-secondary/60 hover:bg-secondary text-primary transition vfx-glow"
          nextLinkClassName="px-3 py-1 rounded-full bg-secondary/60 hover:bg-secondary text-primary transition vfx-glow"
          activeLinkClassName="bg-button text-btnText shadow-lg"
          breakLinkClassName="px-3 py-1 text-primary"
        />
      </div>
    </div>
  );
};

