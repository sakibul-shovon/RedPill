import React from "react";
import { AuthProvider } from "./context/AuthContext";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { isLoggedIn } from "./utils/auth";
import Chatbot from "./components/Chatbot";

// Pages
import Landing from "./pages/Landing";
import Search from "./pages/Search";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MovieDetails from "./pages/MovieDetails";
import ReviewDetails from "./pages/ReviewDetails";
import AIRecommendations from "./pages/AIRecommendations.jsx";
import Watchlist from "./pages/Watchlist.jsx";
import UserProfile from "./pages/UserProfile";
import Friends from "./pages/Friends";

// Route wrappers
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <NavbarVisibility />
        <Routes>
        <Route
          path="/"
          element={isLoggedIn() ? <Navigate to="/dashboard" replace /> : <Landing />}
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/movies/:id" element={<MovieDetails />} />
        <Route path="/search" element={<Search />} />
        <Route path="/reviews/:id" element={<ReviewDetails />} />
        <Route path="/watchlist" element={<Watchlist />} />
        <Route path="/ai" element={<AIRecommendations />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          }
        />

        {/* ✅ New Friends Page */}
        <Route
          path="/friends"
          element={
            <ProtectedRoute>
              <Friends />
            </ProtectedRoute>
          }
        />

        {/* handle occasional bad links */}
        <Route path="/AI Recommendation" element={<Navigate to="/ai" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GlobalChatbotVisibility />
    </Router>
    </AuthProvider>
  );
}

// Show Navbar on main pages including friends
function NavbarVisibility() {
  const { pathname } = useLocation();
  const show =
    pathname === "/" ||
    pathname === "/dashboard" ||
    pathname === "/search" ||
    pathname === "/ai" ||
    pathname === "/watchlist" ||
    pathname.startsWith("/watchlist/") ||
    pathname === "/friends"; // ✅ include friends
  return show ? <Navbar /> : null;
}

// Hide Chatbot only on login/register
function GlobalChatbotVisibility() {
  const { pathname } = useLocation();
  if (pathname === "/login" || pathname === "/register") return null;
  return <Chatbot />;
}
