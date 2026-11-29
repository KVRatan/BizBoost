import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const StartupDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/projects');
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProjects();
  }, []);

  const filtered = projects.filter(p => 
    p.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.techStack?.some(tech => tech.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Project Discovery</h1>
          <p className="text-sm text-gray-500">Explore student startup ideas, join teams, or invest in promising ventures.</p>
        </div>
        <input 
          type="text" 
          placeholder="Search by skill, title, or topic..." 
          className="p-2.5 border rounded-lg w-72 text-sm focus:ring-2 focus:ring-blue-500 outline-none shadow-sm" 
          onChange={e => setSearchTerm(e.target.value)} 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(project => {
          const goal = project.fundingGoal || 0;
          const raised = project.raised || 0;
          const percent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
          const hasImages = project.images && project.images.length > 0;
          const hasDoc = !!project.documentUrl;

          return (
            <div key={project._id} className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col justify-between hover:shadow-md transition">
              <div>
                {/* Header badges */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h2 className="text-xl font-bold text-gray-900 leading-snug line-clamp-1">{project.title}</h2>
                  <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap">
                    {project.stage || 'Concept'}
                  </span>
                </div>

                <p className="text-xs text-gray-500 mb-3">
                  Led by <span className="font-semibold text-gray-700">{project.founderId?.name || 'Unknown'}</span>
                </p>

                {/* Media indicators */}
                {(hasImages || hasDoc) && (
                  <div className="flex gap-2 mb-3">
                    {hasImages && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md flex items-center gap-1">
                        📷 {project.images.length} {project.images.length === 1 ? 'photo' : 'photos'}
                      </span>
                    )}
                    {hasDoc && (
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md flex items-center gap-1">
                        📄 Pitch Deck
                      </span>
                    )}
                  </div>
                )}

                <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                  {project.description}
                </p>

                {/* Tech stack */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {project.techStack?.slice(0, 4).map((t, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      {t}
                    </span>
                  ))}
                  {project.techStack?.length > 4 && (
                    <span className="text-xs text-gray-400 self-center">
                      +{project.techStack.length - 4} more
                    </span>
                  )}
                </div>

                {/* Funding bar */}
                {goal > 0 && (
                  <div className="bg-gray-50 p-3 rounded-xl border mb-4 space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600">Raised: <strong className="text-green-600">${raised.toLocaleString()}</strong></span>
                      <span className="text-gray-500">Goal: ${goal.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-green-600 h-full rounded-full" 
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              <Link 
                to={`/project/${project._id}`} 
                className="block text-center w-full bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl font-semibold text-sm transition shadow-sm mt-2"
              >
                View Details
              </Link>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            No projects found matching your search.
          </div>
        )}
      </div>
    </div>
  );
};

export default StartupDashboard;