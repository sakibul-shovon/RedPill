// src/pages/Landing.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isLoggedIn, removeToken } from '../utils/auth';

function Landing() {
  const navigate = useNavigate();

  const handleLogout = () => {
    removeToken();
    navigate('/');
  };

  return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h1>Welcome to RedPill</h1>
      <p>Discover movies, connect with friends, and manage your watchlist.</p>

      <div style={{ marginTop: '30px' }}>
        {isLoggedIn() ? (
          <>
            <Link to="/dashboard">
              <button>Dashboard</button>
            </Link>
            <button onClick={handleLogout} style={{ marginLeft: '10px' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/register">
              <button>Sign Up</button>
            </Link>
            <Link to="/login" style={{ marginLeft: '10px' }}>
              <button>Login</button>
            </Link>
          </>
        )}
      </div>

      <div style={{ marginTop: '50px' }}>
        <h2>Preview Features</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li>🎬 Browse trending films</li>
          <li>👥 Connect with friends</li>
          <li>📄 Manage your watchlist</li>
          <li>💬 Forum discussions</li>
        </ul>
      </div>
    </div>
  );
}

export default Landing;
