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
    <div className="text-center py-12 px-6">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">Welcome to RedPill</h1>
      <p className="text-lg text-gray-600 mb-8">Discover movies, connect with friends, and manage your watchlist.</p>

      <div className="mt-8">
        {isLoggedIn() ? (
          <>
            <Link to="/dashboard">
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200">
                Dashboard
              </button>
            </Link>
            <button 
              onClick={handleLogout} 
              className="ml-4 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/register">
              <button className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200">
                Sign Up
              </button>
            </Link>
            <Link to="/login">
              <button className="ml-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200">
                Login
              </button>
            </Link>
          </>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">Preview Features</h2>
        <ul className="space-y-3">
          <li className="text-gray-700">🎬 Browse trending films</li>
          <li className="text-gray-700">👥 Connect with friends</li>
          <li className="text-gray-700">📄 Manage your watchlist</li>
          <li className="text-gray-700">💬 Forum discussions</li>
        </ul>
      </div>
    </div>
  );
}

export default Landing;
