import React, { useEffect, useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { Navbar } from "./components/Navbar";
import { Route, Routes, useLocation } from "react-router-dom";
import { Home } from "./routes/Home";
import Signin from "./routes/Signin";
import Signup from "./routes/Signup";
import Account from "./routes/Account";
import BookPage from "./routes/BookPage";
import axios from "axios";
import Footer from "./components/Footer";
import AuthContextProvider from "./context/AuthContext";
import CommandPalette from "./components/CommandPalette";
import Shelf from "./routes/Shelf";
import Collections from "./routes/Collections";
import Trail from "./routes/Trail";

function App() {
  const [books, setBooks] = useState([]);
  let url = "https://example-data.draftbit.com/books?_limit=48";
  const location = useLocation();

  useEffect(() => {
    axios
      .get(url)
      .then((res) => {
        setBooks(res.data);
      })
      .catch((err) => console.log(err));
  }, [url]);

  return (
    <ThemeProvider>
      <AuthContextProvider>
        <Navbar />
        <div className="route-fade">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home books={books} />} />
            <Route path="/signin" element={<Signin />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/account" element={<Account />} />
            <Route path="/book/:id" element={<BookPage />} />
            <Route path="/shelf" element={<Shelf />} />
            <Route path="/collections" element={<Collections books={books} />} />
            <Route path="/trail" element={<Trail />} />
            <Route path=":id" />
          </Routes>
        </div>
        <CommandPalette books={books} />
        <Footer />
      </AuthContextProvider>
    </ThemeProvider>
  );
}

export default App;
