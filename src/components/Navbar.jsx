import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import { AiOutlineClose, AiOutlineMenu } from "react-icons/ai";

import appIcon from "../appIcon.png";
import { useAuth } from "../context/AuthContext";
import StreakBadge from "./StreakBadge";

export const Navbar = () => {
  //all about mobil
  //setState is ture, start function when showing nav bar(3 lines on left top)
  const [nav, setNav] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleNav = () => {
    setNav(!nav);
  };

  const handleSignOut = async () => {
    try {
      await logout();
      navigate("/");
    } catch (e) {
      console.log(e.message);
    }
  };
  // console.log("check!!!", user?.email);
  return (
    <div className="rounded-div flex items-center justify-between h-20 font-bold sticky top-0 z-20 backdrop-blur supports-[backdrop-filter]:bg-primary/80 animated-gradient-bg">
      <div className="items-center justify-between">
        <Link to="/" className="flex items-center justify-between p-2">
          <img className="w-16 rounded-full shadow-xl vfx-glow" src={appIcon} alt="/" />
          <h1 className="text-2xl p-2 filter drop-shadow-lg gradient-text animate-in">Bookworm</h1>
        </Link>
      </div>
      <div className="hidden md:flex items-center">
        <Link to="/collections" className="p-2 vfx-underline">Collections</Link>
        <Link to="/shelf" className="p-2 vfx-underline">Shelf</Link>
        <ThemeToggle />
      </div>

      {user?.email ? (
        <div className="flex items-center">
          <Link to="/account" className="p-4 vfx-underline">
            Account
          </Link>
          <StreakBadge />
          <button onClick={handleSignOut} className="btn-outline hover-float vfx-glow">Sign out</button>
        </div>
      ) : (
        <div className="hidden md:block">
          <Link to="/signin" className="p-4 hover:text-accent vfx-underline">
            Sign In
          </Link>
          <Link
            to="/signup"
            className="btn-primary ml-2 hover-float vfx-glow"
          >
            Sign Up
          </Link>
        </div>
      )}

      {/* menu icon */}
      <div onClick={handleNav} className="block md:hidden cursor-pointer z-10">
        {nav ? <AiOutlineClose size={20} /> : <AiOutlineMenu size={20} />}
      </div>

      {/* Mobile Menu */}
      <div
        className={
          nav
            ? "md:hidden fixed left-0 top-20 flex flex-col items-center justify-between w-full h-[90%] bg-primary/95 backdrop-blur-sm ease-in duration-300 z-10"
            : "fixed left-[-100%] top-20 h[90%] flex flex-col items-center justify-between ease-in duration-300"
        }
      >
        <ul className="w-full p-4">
          <li onClick={handleNav} className="border-b py-6">
            <Link className="vfx-underline" to="/">Home</Link>
          </li>

          {user?.email ? (
            <li onClick={handleNav} className="border-b py-6">
              <Link className="vfx-underline" to="/account">Account</Link>
            </li>
          ) : (
            <li onClick={handleNav} className="border-b py-6">
              <Link className="vfx-underline" to="/signin">Sign In</Link>
            </li>
          )}

          <li className="py-6">
            <ThemeToggle />
          </li>
        </ul>

        <div className="flex flex-col w-full p-4">
          {user?.email ? (
            <Link to="/">
              <button
                onClick={handleSignOut}
                className="w-full my-2 p-3 bg-primary text-primary border border-secondary rounded-2xl shadow-xl hover:shadow-2xl vfx-glow"
              >
                Sign Out
              </button>
            </Link>
          ) : (
            <Link onClick={handleNav} to="/signup">
              <button className="w-full my-2 p-3 btn-primary vfx-glow">
                Sign Up
              </button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

