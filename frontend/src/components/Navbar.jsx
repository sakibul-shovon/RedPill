import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { isLoggedIn, removeToken } from "../utils/auth";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";


const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const logged = isLoggedIn();
  const { user } = useContext(AuthContext) || {};
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    removeToken();
    navigate('/');
    setDrawerOpen(false);
  };

  // Navigation links as a component for reuse
  const NavLinks = () => (
    <>
      <Link to="/" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition" onClick={() => setDrawerOpen(false)}>Home</Link>
      {logged && (
        <Link to="/ai" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition" onClick={() => setDrawerOpen(false)}>AI</Link>
      )}
      {logged && user && (
        <>
          <Link to="/forum" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition" onClick={() => setDrawerOpen(false)}>Forum</Link>
          <Link to="/friends" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition" onClick={() => setDrawerOpen(false)}>Friends</Link>
          <Link to="/friends/activity" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition" onClick={() => setDrawerOpen(false)}>Activity Feed</Link>
          <Link to="/watchlist" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition" onClick={() => setDrawerOpen(false)}>Watchlist</Link>
          <Link to="/profile" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition" onClick={() => setDrawerOpen(false)}>Profile</Link>
          {user.role === 1 && (
            <Link to="/admin" className="text-yellow-400 hover:text-white px-3 py-1 rounded-md transition font-bold" onClick={() => setDrawerOpen(false)}>Admin Dashboard</Link>
          )}
        </>
      )}
    </>
  );


  // Auth buttons as a component for reuse
  const AuthButtons = () => (
    !logged ? (
      <>
        <Link to="/login" className="text-sm px-3 py-1 rounded-md text-gray-200 hover:bg-white/5 transition" onClick={() => setDrawerOpen(false)}>Sign In</Link>
        <Link to="/register" className="text-sm px-3 py-1 rounded-md bg-yellow-500 text-black font-semibold hover:bg-yellow-600" onClick={() => setDrawerOpen(false)}>Sign Up</Link>
      </>
    ) : (
      <button onClick={handleLogout} className="text-sm px-3 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white">Logout</button>
    )
  );

  return (
    <>
      <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 w-[95%] max-w-6xl px-6 py-3 flex items-center justify-between bg-black/50 backdrop-blur-md rounded-xl shadow-lg z-40">
        <div className="flex items-center gap-3">
          <img src="/top.svg" alt="RedPill" className="w-8 h-8 rounded-sm" />
          <Link to="/" className="text-lg font-semibold text-white">RedPill</Link>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-4">
          <NavLinks />
          <button onClick={toggleTheme} className="px-3 py-1 rounded bg-white/5 text-gray-200 shadow-sm hover:brightness-105 transition" title="Toggle theme">
            {theme === "dark" ? "🌙" : "☀️"}
          </button>
          <AuthButtons />
        </div>

        {/* Hamburger for mobile */}
        <button
          className="md:hidden flex items-center justify-center p-2 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
        >
          <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-white">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </nav>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Overlay */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)}></div>
          {/* Drawer */}
          <div className="ml-auto w-4/5 max-w-xs h-full bg-[#18181b] dark:bg-[#18181b] bg-white/95 shadow-2xl flex flex-col p-6 gap-6 animate-slide-in-right relative z-50">
            <button
              className="absolute top-4 right-4 p-2 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
            >
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-gray-300">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="flex flex-col gap-4 mt-8">
              <NavLinks />
              <button onClick={toggleTheme} className="px-3 py-1 rounded bg-white/10 text-gray-200 shadow-sm hover:brightness-105 transition mt-2" title="Toggle theme">
                {theme === "dark" ? "🌙" : "☀️"}
              </button>
              <AuthButtons />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;