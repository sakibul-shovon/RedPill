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
import ForgotPassword from "./pages/ForgotPassword";
import MovieDetails from "./pages/MovieDetails";
import ReviewDetails from "./pages/ReviewDetails";
import AIRecommendations from "./pages/AIRecommendations.jsx";
import Watchlist from "./pages/Watchlist.jsx";
import UserProfile from "./pages/UserProfile";
import Friends from "./pages/Friends";

// Placeholder pages for missing routes
function Placeholder({ title }) {
  return <div style={{ padding: 40, textAlign: 'center', color: '#888' }}><h1>{title} (Coming Soon)</h1></div>;
}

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
          element={<Landing />}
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
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPassword />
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
  {/* Placeholder routes for missing pages */}
  <Route path="/about" element={<Placeholder title="About" />} />
  <Route path="/contact" element={<Placeholder title="Contact" />} />
  <Route path="/terms" element={<Placeholder title="Terms & Conditions" />} />
  <Route path="/privacy" element={<Placeholder title="Privacy Policy" />} />
  <Route path="/discover" element={<Placeholder title="Discover" />} />
  <Route path="/trending" element={<Placeholder title="Trending" />} />
  <Route path="/top-rated" element={<Placeholder title="Top Rated" />} />
  <Route path="/recommendations" element={<Placeholder title="Recommendations" />} />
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

// Always show Navbar on all pages
function NavbarVisibility() {
  return <Navbar />;
}

// Hide Chatbot only on login/register
function GlobalChatbotVisibility() {
  const { pathname } = useLocation();
  if (pathname === "/login" || pathname === "/register") return null;
  return <Chatbot />;
}
