import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { FaTwitter, FaFacebook, FaReddit, FaGithub } from "react-icons/fa";
import AIHelpChat from "../components/AIHelpChat";
import ReadingRoom from "../components/ReadingRoom";

const BookPage = () => {
  const [book, setBook] = useState({});
  const [loading, setLoading] = useState(true);
  const params = useParams();

  const url = `https://example-data.draftbit.com/books/${params.id}`;

  useEffect(() => {
    axios.get(url).then((res) => {
      setBook(res.data);
      setLoading(false);
      console.log(res.data);
    }).catch(() => setLoading(false));
  }, [url]);

  return (
    <>
      <div className="rounded-div my-12 py-8 animate-in">
        <div className="flex flex-col md:flex-row items-start gap-6 py-4">
          {loading ? (
            <div className="w-40 h-56 rounded-xl skeleton" />
          ) : (
            <img className="h-50 rounded-xl shadow-xl vfx-glow" src={book.image_url} alt={book.title} />
          )}

          <div>
            {loading ? (
              <div className="w-64 h-8 rounded-md skeleton m-4" />
            ) : (
              <div className="p-4">
                <p className="text-3xl font-bold gradient-text">{book?.title}</p>
                <button onClick={async () => {
                  // Lazy-load html2canvas from CDN if not present
                  const ensureLib = () => new Promise((resolve, reject) => {
                    if (window.html2canvas) return resolve(window.html2canvas);
                    const s = document.createElement('script');
                    s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
                    s.onload = () => resolve(window.html2canvas);
                    s.onerror = reject;
                    document.body.appendChild(s);
                  });
                  const html2canvas = await ensureLib();
                  const poster = document.createElement('div');
                  poster.className = 'fixed left-[-9999px] top-0 w-[600px] h-[900px] p-6 rounded-2xl';
                  poster.style.background = 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(59,130,246,0.2), rgba(168,85,247,0.2))';
                  poster.innerHTML = `
                    <div style="display:flex;flex-direction:column;height:100%;color:#e2e8f0;font-family:ui-sans-serif,system-ui;">
                      <div style="display:flex;gap:16px;align-items:flex-start;">
                        <img src="${book.image_url || ''}" style="width:220px;height:320px;object-fit:cover;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,0.3)"/>
                        <div style="flex:1">
                          <div style="font-size:28px;font-weight:800;line-height:1.15;margin-bottom:8px;">${book.title || ''}</div>
                          <div style="opacity:.85;margin-bottom:6px;">${book.authors || ''}</div>
                          <div style="display:inline-block;padding:6px 10px;border-radius:9999px;background:rgba(16,185,129,0.15);color:#34d399;font-weight:700;">${book.rating ?? ''}</div>
                        </div>
                      </div>
                      <div style="margin-top:16px;font-size:14px;opacity:.9">${(book.description || '').slice(0,300)}${(book.description||'').length>300?'…':''}</div>
                      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;">
                        <div style="font-weight:700">bookworm.library</div>
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(window.location.href)}" width="120" height="120"/>
                      </div>
                    </div>`;
                  document.body.appendChild(poster);
                  const canvas = await html2canvas(poster, { backgroundColor: null, useCORS: true, scale: 2 });
                  const dataUrl = canvas.toDataURL('image/png');
                  const a = document.createElement('a');
                  a.href = dataUrl;
                  a.download = `${(book.title||'book')}_poster.png`;
                  a.click();
                  poster.remove();
                }} className="btn-outline mt-3 vfx-glow">Create Poster</button>
              </div>
            )}
          </div>
        </div>
      {/* grid start */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="vfx-card p-4 animate-in">
          <div className="justify-between py-4">
            <p className="text-xl font-bold vfx-underline">Book genres</p>
            {loading ? <div className="w-48 h-4 rounded-md skeleton" /> : book?.genres}
          </div>
          <div className="justify-between py-4">
            <p className="text-xl font-bold vfx-underline">Genre list</p>
            {loading ? <div className="w-56 h-4 rounded-md skeleton" /> : book?.genre_list}
          </div>
        </div>
        {/* grid right */}
        <div className="vfx-card p-4 animate-in">
          <p className="text-xl font-bold vfx-underline">Book Details</p>
          <div className="flex justify-between py-4">
            <div>
              <p className="text-xl font-bold vfx-underline">Authors</p>
              {loading ? <div className="w-40 h-4 rounded-md skeleton" /> : book?.authors}
            </div>
            <div>
              <p className="text-xl font-bold vfx-underline">Book Edition</p>
              {loading ? <div className="w-24 h-4 rounded-md skeleton" /> : book?.edition}
            </div>
          </div>
          {/* seperate again */}
          <div className="flex justify-between py-4">
            <div>
              <p className="text-xl font-bold vfx-underline">Number of Pages</p>
              {loading ? <div className="w-16 h-4 rounded-md skeleton" /> : book?.num_pages}
            </div>
            <div>
              <p className="text-xl font-bold vfx-underline">Book Rating</p>
              {loading ? <div className="w-10 h-4 rounded-md skeleton" /> : book?.rating}
            </div>
          </div>
          <div className="flex justify-around p-8 text-accent">
            <FaTwitter className="hover-float" />
            <FaFacebook className="hover-float" />
            <FaReddit className="hover-float" />
            <FaGithub className="hover-float" />
          </div>
        </div>
        {/* Book description on the bottom */}
        <div className="py-4 vfx-card p-4 animate-in">
          <p className="text-xl font-bold vfx-underline">Book Description</p>
          {loading ? (
            <>
              <div className="w-full h-4 rounded-md skeleton mb-2" />
              <div className="w-full h-4 rounded-md skeleton mb-2" />
              <div className="w-2/3 h-4 rounded-md skeleton" />
            </>
          ) : (
            book?.description
          )}
        </div>
      </div>
      </div>
      {/* Reading Room Chat */}
      {!loading && book?.id && <ReadingRoom bookId={book.id} />}
      {/* Floating AI Help Chat */}
      <AIHelpChat book={book} />
    </>
  );
};

export default BookPage;
