import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import StartupDashboard from './pages/StartupDashboard';
import CreateProjectForm from './pages/CreateProjectForm';
import ProjectDetails from './pages/ProjectDetails';
import UserProfile from './pages/UserProfile';
import Login from './pages/Login';
import Register from './pages/Register';
import InvestorDashboard from './pages/InvestorDashboard';
import UpdatesFeed from './pages/UpdatesFeed';
import FindTeammates from './pages/FindTeammates';

const Navigation = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-blue-700 tracking-tight">BizBoost</Link>
        <div className="space-x-6 flex items-center text-sm">
          <Link to="/" className="text-gray-600 hover:text-blue-600 font-medium">Discovery</Link>
          <Link to="/feed" className="text-gray-600 hover:text-blue-600 font-medium">Feed</Link>

          {user?.role === 'Investor' && (
            <Link to="/investors" className="text-green-600 hover:text-green-800 font-bold">Deal Flow</Link>
          )}

          {user ? (
            <>
              <Link to="/profile" className="text-gray-600 hover:text-blue-600 font-medium">Profile</Link>
              {user.role === 'Student Founder' && (
                <Link to="/teammates" className="text-gray-600 hover:text-blue-600 font-medium">Find Teammates</Link>
              )}
              {(user.role === 'Student Founder' || user.role === 'Student' || user.role === 'Technical Collaborator') && (
                <Link to="/pitch" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700">Pitch Project</Link>
              )}
              <button onClick={handleLogout} className="text-gray-500 hover:text-red-600 font-medium ml-4">Logout</button>
            </>
          ) : (
            <div className="pl-4 border-l border-gray-200 flex space-x-4">
              <Link to="/login" className="text-gray-600 font-medium px-2 py-2 hover:text-blue-600">Log in</Link>
              <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700">Sign up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 text-gray-900">
          <Navigation />
          <main className="max-w-6xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<StartupDashboard />} />
              <Route path="/feed" element={<UpdatesFeed />} />
              <Route path="/investors" element={<InvestorDashboard />} />
              <Route path="/pitch" element={<CreateProjectForm />} />
              <Route path="/teammates" element={<FindTeammates />} />
              <Route path="/project/:id" element={<ProjectDetails />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/profile/:id" element={<UserProfile />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;