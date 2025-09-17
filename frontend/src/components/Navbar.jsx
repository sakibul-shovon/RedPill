import React from "react";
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

  const handleLogout = () => {
    removeToken();
    navigate('/');
  };

  return (
    <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 w-[95%] max-w-6xl px-6 py-3 flex items-center justify-between bg-black/50 backdrop-blur-md rounded-xl shadow-lg z-40">
      <div className="flex items-center gap-3">
        <img src="/logo.png" alt="RedPill" className="w-8 h-8 rounded-sm" />
        <Link to="/" className="text-lg font-semibold text-white">RedPill</Link>
      </div>

      <div className="flex items-center gap-4">
        
        <Link to="/" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition">Home</Link>
        <Link to="/ai" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition">Ai</Link>
        {logged && (
          <>
            <Link to="/watchlist" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition">Watchlist</Link>
            <Link to="/profile" className="text-gray-200 hover:text-white px-3 py-1 rounded-md transition">Profile</Link>
            {user && user.role === 1 && (
              <Link to="/admin" className="text-yellow-400 hover:text-white px-3 py-1 rounded-md transition font-bold">Admin Dashboard</Link>
            )}
          </>
        )}

        <button onClick={toggleTheme} className="px-3 py-1 rounded bg-white/5 text-gray-200 shadow-sm hover:brightness-105 transition" title="Toggle theme">
          {theme === "dark" ? "🌙" : "☀️"}
        </button>

        {!logged ? (
          <>
            <Link to="/login" className="text-sm px-3 py-1 rounded-md text-gray-200 hover:bg-white/5 transition">Sign In</Link>
            <Link to="/register" className="text-sm px-3 py-1 rounded-md bg-yellow-500 text-black font-semibold hover:bg-yellow-600">Sign Up</Link>
          </>
        ) : (
          <button onClick={handleLogout} className="text-sm px-3 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white">Logout</button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;