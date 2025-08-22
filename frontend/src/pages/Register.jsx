import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { storeToken } from '../utils/auth';
import './Auth.css';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ first_name: '', last_name: '', username: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/register', formData);
      storeToken(response.data.token);
      navigate('/');
    } catch (err) {
      if (err.response && err.response.data) setError(err.response.data.message || 'Registration failed');
      else setError('Registration failed');
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-left">
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <img src="/redpill-logo.png" alt="logo" style={{width:120,height:120,borderRadius:12,background:'#fff'}} />
        </div>
        <h1>Discover Movies.
          <br />Share Passion.
          <br />Connect Deeply.</h1>
        <p className="auth-sub">Join the ultimate movie social platform where cinephiles unite to discover, discuss, and share their love for films.</p>
        <div className="metrics">
          <div><div className="big">10M+</div><div className="muted">Movies</div></div>
          <div><div className="big">2M+</div><div className="muted">Users</div></div>
          <div><div className="big">50M+</div><div className="muted">Reviews</div></div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h2>Create Account</h2>
          <p className="muted-small">Join the RedPill community today</p>
          {error && <div className="error">{error}</div>}

          <div className="socials">
            <button className="social">G &nbsp; Google</button>
            <button className="social">f &nbsp; Facebook</button>
          </div>

          <div className="or">OR CONTINUE WITH</div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <label>First Name</label>
                <input name="first_name" value={formData.first_name} onChange={handleChange} required />
              </div>
              <div style={{ flex: 1 }}>
                <label>Last Name</label>
                <input name="last_name" value={formData.last_name} onChange={handleChange} required />
              </div>
            </div>

            <label>Username</label>
            <input name="username" value={formData.username} onChange={handleChange} required />

            <label>Email</label>
            <input name="email" type="email" value={formData.email} onChange={handleChange} required />

            <label>Password</label>
            <input name="password" type="password" value={formData.password} onChange={handleChange} required />

            <label>Confirm Password</label>
            <input name="password_confirmation" type="password" value={formData.password_confirmation} onChange={handleChange} required />

            <button type="submit" className="btn-primary full">Create Account</button>
          </form>

          <div className="foot">Already have an account? <Link to="/login" className="accent">Sign in</Link></div>
        </div>
      </div>
    </div>
  );
}

export default Register;
