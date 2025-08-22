import React from 'react';
import { removeToken } from '../utils/auth';

export default function Dashboard() {
  const handleLogout = () => {
    removeToken();
    window.location.href = '/login';
  };

  return (
    <div style={{ maxWidth: 400, margin: '50px auto' }}>
      <h2>Dashboard</h2>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
