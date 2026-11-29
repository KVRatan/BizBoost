import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Student' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 border rounded-lg shadow-sm">
      <h2 className="text-2xl font-bold text-center mb-6">Create Account</h2>
      {error && <div className="text-red-600 bg-red-50 p-3 rounded mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input required type="text" name="name" placeholder="Full Name" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, name: e.target.value})} />
        <input required type="email" name="email" placeholder="Email" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, email: e.target.value})} />
        <input required type="password" name="password" placeholder="Password" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, password: e.target.value})} />
        <select name="role" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, role: e.target.value})} value={formData.role}>
          <option value="Student">Student</option>
          <option value="Academic Mentor">Academic Mentor</option>
          <option value="Investor">Investor</option>
        </select>
        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Sign Up</button>
      </form>
      <p className="text-center mt-4 text-sm">Already have an account? <Link to="/login" className="text-blue-600">Log in</Link></p>
    </div>
  );
};

export default Register;