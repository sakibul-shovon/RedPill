import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { storeToken } from '../utils/auth';
import './Auth.css';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/login', formData);
      storeToken(response.data.token);
      navigate('/');
    } catch (err) {
      if (err.response && err.response.data) setError(err.response.data.message || 'Login failed');
      else setError('Login failed');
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
          <h2>Welcome Back</h2>
          <p className="muted-small">Sign in to your RedPill account</p>
          {error && <div className="error">{error}</div>}

          <div className="socials">
            <button className="social">G &nbsp; Google</button>
            <button className="social">f &nbsp; Facebook</button>
          </div>

          <div className="or">OR CONTINUE WITH</div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label>Email</label>
            <input name="email" type="email" value={formData.email} onChange={handleChange} required />
            <label>Password</label>
            <input name="password" type="password" value={formData.password} onChange={handleChange} required />
            <div className="form-row">
              <label className="checkbox"><input type="checkbox" /> Remember me</label>
              <Link to="/forgot" className="forgot">Forgot password?</Link>
            </div>

            <button type="submit" className="btn-primary full">Sign In</button>
          </form>

          <div className="foot">Don't have an account? <Link to="/register" className="accent">Sign up</Link></div>
        </div>
      </div>
    </div>
  );
}

export default Login;
