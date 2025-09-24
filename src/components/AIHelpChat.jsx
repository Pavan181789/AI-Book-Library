import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * AIHelpChat
 * - Floating chat/help widget to provide quick insights about a book
 * - Shows rating, authors, pages, and attempts to fetch a live price via Google Books API
 * - No API key required for basic usage (subject to rate limits)
 */
export default function AIHelpChat({ book, books = [], defaultOpen = false, injectPrompt = "" }) {
  const [open, setOpen] = useState(false);
  const [avoidFooter, setAvoidFooter] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi, how can I help you? I can share details about this book — price, rating, authors, page count, a short summary, and whether it's suitable for different age groups.",
    },
  ]);
  const [input, setInput] = useState("");
  const [price, setPrice] = useState(null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const scrollRef = useRef(null);
  const [lastIntent, setLastIntent] = useState(null);

  const title = book?.title || "";
  const authors = Array.isArray(book?.authors)
    ? book.authors.join(", ")
    : book?.authors || "Unknown";
  const rating = book?.rating ?? "N/A";
  const pages = book?.num_pages ?? "N/A";

  useEffect(() => {
    if (open) {
      // Auto-scroll to bottom when opening or when messages change
      setTimeout(() => {
        scrollRef.current?.scrollTo({ top: 999999, behavior: "smooth" });
      }, 50);
    }
  }, [open, messages.length]);

  useEffect(() => {
    if (defaultOpen) setOpen(true);
    if (injectPrompt) {
      setMessages((m) => [...m, { role: "user", content: injectPrompt }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Observe footer to avoid overlap
  useEffect(() => {
    const footer = document.getElementById('app-footer');
    if (!footer || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      setAvoidFooter(!!entry?.isIntersecting);
    }, { threshold: 0.01 });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  const briefSummary = useMemo(() => {
    const desc = (book?.description || "").replace(/\s+/g, " ").trim();
    if (!desc) return "No description available.";
    if (desc.length <= 240) return desc;
    return desc.slice(0, 240) + "…";
  }, [book?.description]);

  const isAdultContent = useMemo(() => {
    const text = [book?.genres, book?.genre_list, book?.description, book?.title]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const adultKeywords = [
      "erotica",
      "explicit",
      "mature",
      "adult",
      "graphic sexual",
      "sexual content",
      "violence",
      "gore",
      "nsfw",
    ];
    return adultKeywords.some((k) => text.includes(k));
  }, [book?.genres, book?.genre_list, book?.description, book?.title]);

  const ageSuitability = () => {
    const g = `${book?.genres || ""} ${book?.genre_list || ""}`.toLowerCase();
    const suitability = [];
    if (isAdultContent) {
      suitability.push("Warning: This title appears to contain adult (18+) content.");
    }
    if (g.includes("horror") || g.includes("thriller")) {
      suitability.push("Contains potentially scary themes; better suited for older teens/adults.");
    }
    if (g.includes("romance")) {
      suitability.push("Romance themes; check maturity level before recommending to younger readers.");
    }
    if (g.includes("children") || g.includes("middle grade") || g.includes("young reader")) {
      suitability.push("This seems appropriate for children or young readers.");
    }
    if (suitability.length === 0) {
      suitability.push("Suitable for most audiences; check individual preferences.");
    }
    return suitability.join(" ");
  };

  const recommendByAge = () => {
    // Simple, static recommendations by broad age group.
    const adultRecs = [
      '"The Night Circus" (Fantasy, Adults 18+)',
      '"Gone Girl" (Thriller, Adults 18+)',
      '"The Goldfinch" (Literary, Adults 18+)',
    ];
    const childRecs = [
      '"Charlotte\'s Web" (Children)',
      '"The Secret Garden" (Children)',
      '"Percy Jackson: The Lightning Thief" (Middle Grade)',
    ];
    return {
      adult: adultRecs,
      children: childRecs,
    };
  };

  const fetchPrice = async () => {
    if (!title) return null;
    try {
      setLoadingPrice(true);
      // Search by title and author
      const q = encodeURIComponent(`${title} ${authors?.split(",")[0] || ""}`);
      const url = `https://www.googleapis.com/books/v1/volumes?q=intitle:${q}&maxResults=5`;
      const res = await fetch(url);
      const data = await res.json();
      const items = data?.items || [];

      for (const item of items) {
        const sale = item?.saleInfo;
        const list = sale?.listPrice || sale?.retailPrice;
        if (list?.amount && list?.currencyCode) {
          return `${list.amount.toFixed(2)} ${list.currencyCode}`;
        }
      }
      return null;
    } catch (e) {
      return null;
    } finally {
      setLoadingPrice(false);
    }
  };

  const answer = async (question) => {
    const lower = question.trim().toLowerCase();

    // Mood recommendations (cozy, dark, uplifting, epic) with optional length filters
    const moodMap = {
      cozy: ["cozy", "autumn", "comfort", "warm"],
      dark: ["dark", "twisty", "gothic", "noir", "bleak"],
      uplifting: ["uplifting", "hope", "inspiring", "feel good"],
      epic: ["epic", "saga", "sweeping", "grand"],
    };
    const wantsShort = /(under|<|less than).*?(200|250|300)\s*pages/.test(lower) || lower.includes("short") || lower.includes("< 300 pages");
    for (const [mood, keys] of Object.entries(moodMap)) {
      if (keys.some((k) => lower.includes(k))) {
        const maxPages = wantsShort ? 320 : Infinity;
        const list = (books || []).filter((b) => {
          const text = `${b?.genres || ""} ${b?.genre_list || ""} ${b?.description || ""}`.toLowerCase();
          const pages = b?.num_pages || 0;
          return keys.some((k) => text.includes(k)) && pages <= maxPages;
        }).slice(0, 6);
        if (list.length) {
          const lines = [
            `Here are some ${mood}${wantsShort ? " and short" : ""} picks:`,
            ...list.map((b) => `• ${b.title} — ${b.authors || "Unknown"}${b.num_pages ? ` (${b.num_pages} pages)` : ""}`),
          ];
          return lines.join("\n");
        }
        return `I couldn't find clear ${mood} matches. Try another mood or open the Collections page for ideas.`;
      }
    }

    // Greeting handling
    const greetings = ["hi", "hello", "hey", "yo", "good morning", "good afternoon", "good evening"];
    if (greetings.some((g) => lower === g || lower.startsWith(g + " "))) {
      setLastIntent("greet");
      return "Hi, how can I help you? I can tell you if this is a good read, its price, rating, authors, pages, or recommend books for kids and adults.";
    }

    // Generic confirmations like "yes"
    if (["yes", "yeah", "yep", "sure", "ok", "okay"].includes(lower)) {
      setLastIntent("confirm");
      return "Great! What would you like to know? Try: price, rating, summary, good to read?, kids recommendations, or adults (18+) recommendations.";
    }

    if (lower.includes("price") || lower.includes("cost")) {
      setLastIntent("price");
      if (price) {
        return `The latest price I found is ${price}.`;
      }
      const p = await fetchPrice();
      if (p) {
        setPrice(p);
        return `The latest price I found is ${p}.`;
      }
      return "Sorry, I couldn't find a current price for this book.";
    }

    if (lower.includes("rating") || lower.includes("review")) {
      setLastIntent("rating");
      return `The community rating for "${title}" is ${rating}.`;
    }

    if (lower.includes("author") || lower.includes("writer")) {
      setLastIntent("author");
      return `This book is by ${authors}.`;
    }

    if (lower.includes("page") || lower.includes("length") || lower.includes("long")) {
      setLastIntent("pages");
      return `It has ${pages} pages.`;
    }

    if (lower.includes("summary") || lower.includes("about") || lower.includes("describe")) {
      setLastIntent("summary");
      return `Here's a quick summary: ${briefSummary}`;
    }

    if (
      lower.includes("good to read") ||
      lower.includes("good read") ||
      lower.includes("is it good") ||
      lower.includes("suitable") ||
      lower.includes("appropriate") ||
      lower.includes("kid") ||
      lower.includes("child") ||
      lower.includes("children") ||
      lower.includes("18+") ||
      lower.includes("adult")
    ) {
      setLastIntent("suitability");
      const suitabilityText = ageSuitability();
      const recs = recommendByAge();
      const warn = isAdultContent
        ? "\n\n⚠️ This book may contain adult content (18+). Please make sure you are of the appropriate age before reading."
        : "";

      // Extract simple themes from description/genres
      const baseText = `${book?.genres || ""} ${book?.genre_list || ""} ${book?.description || ""}`.toLowerCase();
      const themeWords = ["friendship", "survival", "love", "war", "mystery", "adventure", "family", "magic", "power", "courage", "betrayal", "society", "dystopia", "heist"];
      const themes = themeWords.filter((w) => baseText.includes(w)).slice(0, 4);

      const lines = [];
      lines.push(`Is it a good read? I'd say yes if you enjoy its genre and themes.`);
      lines.push(`• Title: "${title}" — Rating: ${rating}, Pages: ${pages}`);
      if (book?.genres) lines.push(`• Genre: ${book.genres}`);
      if (themes.length) lines.push(`• Main themes: ${themes.join(", ")}`);
      lines.push(`• Suitability: ${suitabilityText}`);
      lines.push("");
      lines.push(`Recommendations by age:`);
      lines.push(`- Adults (18+): ${recs.adult.join(", ")}`);
      lines.push(`- Children: ${recs.children.join(", ")}`);
      if (warn) lines.push(warn);
      return lines.join("\n");
    }

    // Fallback helpful answer
    setLastIntent("fallback");
    return `"${title}" by ${authors}. Rating: ${rating}. Pages: ${pages}. ${price ? `Approx. price: ${price}.` : "Ask me for the latest price."}`;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;

    setMessages((m) => [...m, { role: "user", content: q }]);
    setInput("");

    const reply = await answer(q);
    setMessages((m) => [
      ...m,
      { role: "assistant", content: reply },
      {
        role: "assistant",
        content: "Do you have any doubts or need additional help?",
      },
    ]);
  };

  return (
    <div className="fixed right-4 md:right-6 z-40" style={{ bottom: `calc(env(safe-area-inset-bottom, 0px) + ${avoidFooter ? '6rem' : '1rem'})` }}>
      {/* Toggle Button */}
      <button
        aria-label="Open help"
        onClick={() => setOpen((o) => !o)}
        className="btn-primary hover-float rounded-full px-4 py-3 shadow-xl"
      >
        {open ? "Close Help" : "Ask About Book"}
      </button>

      {/* Panel */}
      {open && (
        <div className="mt-3 w-[92vw] sm:w-[400px] card-glass p-4 shadow-2xl">
          <div className="flex items-start gap-3">
            {book?.image_url && (
              <img
                src={book.image_url}
                alt={title}
                className="w-14 h-20 object-cover rounded-md shadow"
              />
            )}
            <div>
              <h3 className="font-bold text-lg leading-snug">{title}</h3>
              <p className="text-sm text-primary/80">{authors}</p>
              <p className="text-sm mt-1">Rating: <span className="font-semibold">{rating}</span></p>
              <p className="text-sm">Pages: <span className="font-semibold">{pages}</span></p>
              <p className="text-sm mt-1">
                Price: {loadingPrice ? (
                  <span className="italic">checking…</span>
                ) : price ? (
                  <span className="font-semibold">{price}</span>
                ) : (
                  <button onClick={async () => {
                    const p = await fetchPrice();
                    if (p) setPrice(p);
                  }} className="underline text-accent">Check price</button>
                )}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="mt-3 max-h-56 overflow-y-auto pr-1">
            {messages.map((m, i) => (
              <div key={i} className={`my-2 ${m.role === "user" ? "text-right" : "text-left"}`}>
                <div
                  className={`inline-block px-3 py-2 rounded-xl shadow ${
                    m.role === "user"
                      ? "bg-button text-btnText"
                      : "bg-secondary/60 text-primary"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
          </div>

          {/* Composer */}
          <form onSubmit={onSubmit} className="mt-3 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="input"
              placeholder="Ask about price, rating, pages…"
            />
            <button className="btn-primary">Send</button>
          </form>
        </div>
      )}
    </div>
  );
}
