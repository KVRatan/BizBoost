import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const InvestorDashboard = () => {
  const [investments, setInvestments] = useState([]);

  useEffect(() => {
    const fetchInvestments = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/projects/investable');
        const data = await res.json();
        setInvestments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchInvestments();
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Investor Deal Flow</h1>
        <p className="text-sm text-gray-500">
          Discover student startups raising capital. Review their pitch decks, contact founders, and submit investment offers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {investments.map(project => {
          const goal = project.fundingGoal || 0;
          const raised = project.raised || 0;
          const percent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
          const hasImages = project.images && project.images.length > 0;
          const hasDoc = !!project.documentUrl;

          return (
            <div key={project._id} className="bg-white p-6 border rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="flex justify-between items-start mb-2 gap-2">
                  <h2 className="text-xl font-bold text-gray-900">{project.title}</h2>
                  <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                    {project.stage || 'Concept'}
                  </span>
                </div>

                <p className="text-sm text-gray-500 mb-3">
                  Founder: <span className="font-semibold text-gray-700">{project.founderId?.name || 'Student Founder'}</span>
                </p>

                {(hasImages || hasDoc) && (
                  <div className="flex gap-2 mb-3">
                    {hasImages && (
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md">
                        📷 {project.images.length} {project.images.length === 1 ? 'image' : 'images'}
                      </span>
                    )}
                    {hasDoc && (
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md">
                        📄 Pitch Deck Included
                      </span>
                    )}
                  </div>
                )}

                <p className="text-gray-700 text-sm mb-4 line-clamp-3 leading-relaxed">
                  {project.description}
                </p>
                
                {/* Funding Tracker */}
                <div className="bg-gray-50 p-3.5 rounded-xl border mb-4 space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-700">Goal: ${goal.toLocaleString()}</span>
                    <span className="text-green-600">Raised: ${raised.toLocaleString()} ({percent}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-green-600 h-full rounded-full" 
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Link 
                  to={`/project/${project._id}`} 
                  className="block text-center w-full bg-blue-600 text-white p-2.5 rounded-xl font-semibold text-sm hover:bg-blue-700 transition shadow-sm"
                >
                  View Details & Invest
                </Link>

                {project.founderId?._id && (
                  <Link 
                    to={`/profile/${project.founderId._id}`} 
                    className="block text-center w-full bg-gray-100 text-gray-800 p-2 rounded-xl text-xs font-medium hover:bg-gray-200 transition"
                  >
                    Contact Founder Profile
                  </Link>
                )}
              </div>
            </div>
          );
        })}

        {investments.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            No investable projects are seeking funding right now.
          </div>
        )}
      </div>
    </div>
  );
};

export default InvestorDashboard;