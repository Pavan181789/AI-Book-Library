import React from "react";
import { BookSearch } from "../components/BookSearch";
import AIHelpChat from "../components/AIHelpChat";

export const Home = ({ books }) => {
  // console.log(books);

  return (
    <div>
      <BookSearch books={books} />
      {/* Floating AI Help visible on home too; uses first book as context if available */}
      {Array.isArray(books) && books.length > 0 && (
        <AIHelpChat book={books[0]} />
      )}
    </div>
  );
};
