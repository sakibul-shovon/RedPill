import React from "react";
import { AuthProvider } from "./context/AuthContext";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot";
import Footer from "./components/Footer";

// Pages
import Landing from "./pages/Landing";
import Search from "./pages/Search";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import MovieDetails from "./pages/MovieDetails";
import ReviewDetails from "./pages/ReviewDetails";
import AIRecommendations from "./pages/AIRecommendations.jsx";
import Watchlist from "./pages/Watchlist.jsx";
import UserProfile from "./pages/UserProfile";
import Friends from "./pages/Friends";
import FriendActivityFeed from "./pages/FriendActivityFeed";

// Forum pages
import ForumFeed from "./pages/ForumFeed";
import ForumPostDetail from "./pages/ForumPostDetail.jsx";
import ForumPostCreateEdit from "./pages/ForumPostCreateEdit";

// Info pages
import About from "./pages/About";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";

// New dedicated pages
import Recommended from "./pages/Recommended";
import TopTrending from "./pages/TopTrending";
import TopRated from "./pages/TopRated";

// Placeholder pages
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
        <main className="flex-1">
          <Routes>

            <Route path="/" element={<Landing />} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/movies/:id" element={<MovieDetails />} />
            <Route path="/search" element={<Search />} />
            <Route path="/reviews/:id" element={<ReviewDetails />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/ai" element={<AIRecommendations />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/discover" element={<Placeholder title="Discover" />} />
            <Route path="/trending" element={<TopTrending />} />
            <Route path="/top-rated" element={<TopRated />} />
            <Route path="/recommendations" element={<ProtectedRoute><Recommended /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
            <Route path="/forgot-password" element={ <PublicRoute> <ForgotPassword /></PublicRoute>}/>

            <Route path="/profile/:id" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />

            <Route
              path="/friends/activity"
              element={
                <ProtectedRoute>
                  <FriendActivityFeed />
                </ProtectedRoute>
              }
            />

            <Route path="/friends" element={<ProtectedRoute><Friends /></ProtectedRoute>} />

            {/* ✅ Forum routes */}
            <Route path="/forum" element={<ProtectedRoute><ForumFeed /></ProtectedRoute>} />
            <Route path="/forum/create" element={<ProtectedRoute><ForumPostCreateEdit /></ProtectedRoute>} />
            <Route path="/forum/edit/:postId" element={<ProtectedRoute><ForumPostCreateEdit /></ProtectedRoute>} />
            <Route path="/forum/:postId" element={<ProtectedRoute><ForumPostDetail /></ProtectedRoute>} />

            {/* Redirects */}
            <Route path="/AI Recommendation" element={<Navigate to="/ai" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <FooterVisibility />
        <GlobalChatbotVisibility />
      </Router>
    </AuthProvider>
  );
}

// Always show Navbar
function NavbarVisibility() {
  return <Navbar />;
}

// Show Footer on all pages except login/register
function FooterVisibility() {
  const { pathname } = useLocation();
  if (pathname === "/login" || pathname === "/register") return null;
  return <Footer />;
}

// Hide Chatbot only on login/register
function GlobalChatbotVisibility() {
  const { pathname } = useLocation();
  if (pathname === "/login" || pathname === "/register") return null;
  return <Chatbot />;
}
