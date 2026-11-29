import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 border rounded-lg shadow-sm">
      <h2 className="text-2xl font-bold text-center mb-6">Sign In</h2>
      {error && <div className="text-red-600 bg-red-50 p-3 rounded mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input required type="email" name="email" placeholder="Email" className="w-full p-2 border rounded" onChange={e => setCredentials({...credentials, email: e.target.value})} />
        <input required type="password" name="password" placeholder="Password" className="w-full p-2 border rounded" onChange={e => setCredentials({...credentials, password: e.target.value})} />
        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Log In</button>
      </form>
      <p className="text-center mt-4 text-sm">Don't have an account? <Link to="/register" className="text-blue-600">Sign up</Link></p>
    </div>
  );
};

export default Login;