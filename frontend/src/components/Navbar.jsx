import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="w-full px-6 py-4 flex items-center justify-between bg-white dark:bg-gray-900 shadow">
      <div className="flex items-center gap-3">
        <img src="/logo192.png" alt="RedPill" className="w-8 h-8" />
        <span className="text-xl font-bold text-gray-900 dark:text-white">RedPill</span>
      </div>
      <div className="flex items-center gap-6">
        <Link to="/" className="text-gray-900 dark:text-white hover:underline">Home</Link>
        <Link to="/discover" className="text-gray-900 dark:text-white hover:underline">Discover</Link>
        <Link to="/social" className="text-gray-900 dark:text-white hover:underline">Social</Link>
        <Link to="/watchlist" className="text-gray-900 dark:text-white hover:underline">Watchlist</Link>
        <button
          onClick={toggleTheme}
          className="ml-4 px-3 py-1 rounded bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white shadow hover:bg-gray-300 dark:hover:bg-gray-700 transition"
        >
          {theme === "dark" ? "🌙" : "☀️"}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;