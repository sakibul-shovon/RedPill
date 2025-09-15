import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { isLoggedIn } from "./utils/auth";
import Chatbot from "./components/Chatbot";
import { AuthProvider } from "./context/AuthContext";
import Landing from "./pages/Landing";
import Search from "./pages/Search";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MovieDetails from "./pages/MovieDetails";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import ReviewDetails from "./pages/ReviewDetails";
import AIRecommendations from "./pages/AIRecommendations.jsx";
import Watchlist from "./pages/Watchlist.jsx";
import UserProfile from "./pages/UserProfile";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <NavbarVisibility />
        <Routes>
          <Route path="/" element={isLoggedIn() ? <Navigate to="/dashboard" replace /> : <Landing />} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/movies/:id" element={<MovieDetails />} />
          <Route path="/search" element={<Search />} />
          <Route path="/reviews/:id" element={<ReviewDetails />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="/ai" element={<AIRecommendations />} />
          <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          {/* handle occasional bad links or encoded names */}
          <Route path="/AI Recommendation" element={<Navigate to="/ai" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <GlobalChatbotVisibility />
      </Router>
    </AuthProvider>
  );
}

function NavbarVisibility() {
  const { pathname } = useLocation();
  // show navbar on landing, dashboard, AI page, and watchlist (including subpaths)
  const show =
  pathname === "/" ||
    pathname === "/dashboard" ||
  pathname === "/search" ||
    pathname === "/ai" ||
    pathname === "/watchlist" ||
    pathname.startsWith("/watchlist/");
  return show ? <Navbar /> : null;
}

function GlobalChatbotVisibility() {
  const { pathname } = useLocation();
  // hide chatbot only on login and register pages
  if (pathname === '/login' || pathname === '/register') return null;
  return <Chatbot />;
}