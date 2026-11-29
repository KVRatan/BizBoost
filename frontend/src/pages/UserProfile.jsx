import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const UserProfile = () => {
  const { id } = useParams();
  const { user: authUser, token } = useAuth();
  
  const [profileUser, setProfileUser] = useState(null);
  const [myProjects, setMyProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const targetUserId = id || authUser?.id;
      if (!targetUserId) return;

      // Fetch user details
      const userRes = await fetch(`http://localhost:5000/api/users/${targetUserId}`);
      if (userRes.ok) {
        const userData = await userRes.json();
        setProfileUser(userData);
      }

      // Fetch user projects
      const projRes = await fetch('http://localhost:5000/api/projects');
      const allProjects = await projRes.json();
      setMyProjects(allProjects.filter(p => p.founderId?._id === targetUserId));
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id || authUser) {
      fetchProfileData();
    } else {
      setLoading(false);
    }
  }, [id, authUser]);

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMyProjects(myProjects.filter(p => p._id !== projectId));
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete project');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting project');
    }
  };

  if (loading) return <div className="text-center mt-10 text-gray-500 font-medium">Loading profile...</div>;
  if (!profileUser) return <div className="text-center mt-10 text-gray-500 font-medium">User not found or please log in.</div>;

  const isOwnProfile = !id || id === authUser?.id;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Card */}
      <div className="bg-white p-8 border rounded-2xl flex flex-wrap items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-extrabold uppercase shadow-sm">
            {profileUser.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{profileUser.name}</h1>
            <p className="text-sm font-semibold text-blue-700">{profileUser.role}</p>
            {profileUser.email && (
              <p className="text-sm text-gray-500 mt-1">
                Email: <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profileUser.email)}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{profileUser.email}</a>
              </p>
            )}
          </div>
        </div>

        {profileUser.email && !isOwnProfile && (
          <a 
            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profileUser.email)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm"
          >
            Send Email
          </a>
        )}
      </div>

      {/* Startups Founded */}
      <div className="bg-white p-6 border rounded-2xl shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Startups {!isOwnProfile ? 'They' : 'I'} Founded
          </h2>
          {isOwnProfile && (
            <Link to="/pitch" className="text-sm bg-blue-50 text-blue-700 font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">
              + Pitch New Idea
            </Link>
          )}
        </div>

        {myProjects.length === 0 ? (
          <p className="text-gray-500 text-sm py-4">No projects launched yet.</p>
        ) : (
          <ul className="space-y-3">
            {myProjects.map(p => {
              const pendingOffers = p.investments?.filter(i => i.status === 'Pending').length || 0;

              return (
                <li key={p._id} className="p-4 bg-gray-50 border rounded-xl flex flex-wrap justify-between items-center gap-3 hover:bg-gray-100/60 transition">
                  <div>
                    <Link to={`/project/${p._id}`} className="font-bold text-gray-900 hover:text-blue-600 text-base">
                      {p.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-500">
                      <span>Goal: ${p.fundingGoal || 0}</span>
                      <span>&bull;</span>
                      <span className="text-green-700 font-semibold">Raised: ${p.raised || 0}</span>
                      {pendingOffers > 0 && isOwnProfile && (
                        <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                          ⚡ {pendingOffers} pending investment {pendingOffers === 1 ? 'offer' : 'offers'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link 
                      to={`/project/${p._id}`}
                      className="text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-medium px-3 py-1.5 rounded-lg transition"
                    >
                      View Details
                    </Link>

                    {isOwnProfile && (
                      <button 
                        onClick={() => handleDeleteProject(p._id)} 
                        className="text-xs bg-red-50 text-red-600 hover:bg-red-100 font-medium px-3 py-1.5 rounded-lg transition"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default UserProfile;