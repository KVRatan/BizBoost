import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Investment form state for investors
  const [investAmount, setInvestAmount] = useState('');
  const [investNote, setInvestNote] = useState('');
  const [investSubmitting, setInvestSubmitting] = useState(false);
  const [investSuccess, setInvestSuccess] = useState('');

  const fetchProject = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/projects/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProject(data);
      } else {
        // Fallback for list fetch if single endpoint has any issue
        const allRes = await fetch('http://localhost:5000/api/projects');
        const allData = await allRes.json();
        const found = allData.find(p => p._id === id);
        setProject(found);
      }
    } catch (err) {
      console.error('Error fetching project:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const handleInvestmentSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      alert('Please log in as an Investor to make an investment offer.');
      return;
    }
    const amountNum = Number(investAmount);
    if (!amountNum || amountNum <= 0) {
      alert('Please enter a valid investment amount greater than 0.');
      return;
    }

    setInvestSubmitting(true);
    setInvestSuccess('');

    try {
      const res = await fetch(`http://localhost:5000/api/projects/${id}/invest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: amountNum,
          note: investNote
        })
      });

      const data = await res.json();
      if (res.ok) {
        setInvestSuccess('Investment proposal submitted! The founder has been notified to review and accept it.');
        setInvestAmount('');
        setInvestNote('');
        fetchProject();
      } else {
        alert(data.message || 'Failed to submit investment proposal');
      }
    } catch (err) {
      console.error(err);
      alert('Network error while submitting investment proposal');
    } finally {
      setInvestSubmitting(false);
    }
  };

  const handleUpdateInvestmentStatus = async (investmentId, status) => {
    if (!token) return;
    const confirmMsg = status === 'Accepted'
      ? 'Accept this investment proposal? The funds will be added to the project raised total.'
      : 'Decline this investment proposal?';
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch(`http://localhost:5000/api/projects/${id}/investments/${investmentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const data = await res.json();
      if (res.ok) {
        alert(`Investment proposal ${status.toLowerCase()}!`);
        fetchProject();
      } else {
        alert(data.message || 'Failed to update investment status');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating investment status');
    }
  };

  if (loading) return <div className="text-center mt-12 text-gray-500 font-medium">Loading project details...</div>;
  if (!project) return <div className="text-center mt-12 text-gray-500 font-medium">Project not found.</div>;

  const isFounder = user && project.founderId && (user.id === project.founderId._id || user.id === project.founderId);
  const isInvestor = user && user.role === 'Investor';
  const fundingGoal = project.fundingGoal || 0;
  const raised = project.raised || 0;
  const percentFunded = fundingGoal > 0 ? Math.min(100, Math.round((raised / fundingGoal) * 100)) : 0;
  const images = project.images || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link to="/" className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
          &larr; Back to Discovery
        </Link>
        <div className="flex items-center gap-2">
          <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-1 rounded-full">
            {project.stage || 'Concept'}
          </span>
          <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-1 rounded-full">
            {project.status || 'Active'}
          </span>
        </div>
      </div>

      {/* Main Pitch Card */}
      <div className="bg-white p-8 border rounded-2xl shadow-sm space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
            {project.title}
          </h1>
          {project.elevatorPitch && (
            <p className="text-lg text-blue-700 font-medium italic">
              "{project.elevatorPitch}"
            </p>
          )}
        </div>

        {/* Founder & Contact Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg uppercase shadow-sm">
              {(project.founderId?.name || 'F').charAt(0)}
            </div>
            <div>
              <h4 className="font-bold text-gray-900">{project.founderId?.name || 'Founder'}</h4>
              <p className="text-xs text-gray-500">
                {project.founderId?.role || 'Student Founder'}
                {project.founderId?.email && (
                  <span className="ml-2 text-gray-700 font-medium">
                    &bull; <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(project.founderId.email)}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{project.founderId.email}</a>
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {project.founderId?._id && (
              <Link 
                to={`/profile/${project.founderId._id}`}
                className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 text-sm font-medium px-4 py-2 rounded-lg transition shadow-sm"
              >
                View Profile
              </Link>
            )}
            {project.founderId?.email && (
              <a 
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(project.founderId.email)}&su=${encodeURIComponent(`Interested in ${project.title}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition shadow-sm flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Contact Founder
              </a>
            )}
          </div>
        </div>

        {/* Financials & Funding Progress */}
        <div className="bg-gradient-to-br from-blue-50/80 to-indigo-50/50 p-6 rounded-2xl border border-blue-100 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-3xl font-extrabold text-gray-900">
                ${raised.toLocaleString()}
              </span>
              <span className="text-sm text-gray-500 ml-2 font-medium">
                raised of ${fundingGoal.toLocaleString()} goal
              </span>
            </div>
            <div className="text-right">
              <span className="text-xl font-bold text-blue-700">{percentFunded}%</span>
              <span className="text-xs text-gray-500 ml-1">funded</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-blue-200/60 rounded-full h-3.5 overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-500" 
              style={{ width: `${percentFunded}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-xs text-gray-500 font-medium pt-1">
            <span>Stage: {project.stage}</span>
            <span>
              {fundingGoal > raised 
                ? `$${(fundingGoal - raised).toLocaleString()} remaining to goal` 
                : 'Goal fully reached!'}
            </span>
          </div>
        </div>

        {/* Project Pictures Carousel / Gallery */}
        {images.length > 0 && (
          <div className="space-y-3 border-t pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Idea Pictures & Mockups</h3>
              {images.length > 1 && (
                <span className="text-xs text-gray-500 font-medium">
                  {activeImageIdx + 1} of {images.length}
                </span>
              )}
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-800 shadow">
              <div className="w-full h-80 sm:h-[420px] flex items-center justify-center bg-black">
                <img 
                  src={images[activeImageIdx]} 
                  alt={`Project image ${activeImageIdx + 1}`} 
                  className="w-full h-full object-contain"
                />
              </div>

              {images.length > 1 && (
                <>
                  {activeImageIdx > 0 && (
                    <button 
                      onClick={() => setActiveImageIdx(prev => prev - 1)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/90 text-white p-2.5 rounded-full transition shadow-lg"
                      title="Previous"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                  )}
                  {activeImageIdx < images.length - 1 && (
                    <button 
                      onClick={() => setActiveImageIdx(prev => prev + 1)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/90 text-white p-2.5 rounded-full transition shadow-lg"
                      title="Next"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Clickable Image Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-2">
                {images.map((imgUrl, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition ${
                      idx === activeImageIdx ? 'border-blue-600 scale-105' : 'border-gray-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Pitch Document / Deck */}
        {project.documentUrl && (
          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-3">Pitch Deck & Documentation</h3>
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-blue-50/60 rounded-xl border border-blue-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                  📄
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">
                    {project.documentName || 'Official Pitch Document / Deck'}
                  </h4>
                  <p className="text-xs text-gray-500">Uploaded by founder</p>
                </div>
              </div>
              <a 
                href={project.documentUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition shadow-sm flex items-center gap-1.5"
              >
                <span>View / Download Deck</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Description & Problem Statement</h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
            {project.description}
          </p>
        </div>

        {/* Tech Stack */}
        {project.techStack && project.techStack.length > 0 && (
          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-3">Tech Stack</h3>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech, idx) => (
                <span key={idx} className="bg-gray-100 text-gray-800 text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg border">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Requirements */}
        {project.requirements && (
          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Who We Are Looking For</h3>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-gray-700 text-sm">
              {project.requirements}
            </div>
          </div>
        )}
      </div>

      {/* INVESTOR INTERACTION SECTION: Offer / Update Investment */}
      {isInvestor && (
        <div className="bg-white p-8 border rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Investor Investment Offer</h3>
              <p className="text-sm text-gray-500">
                Contact the founder and submit your proposed investment amount. Once accepted by the founder, this will officially update the project's raised funding.
              </p>
            </div>
            <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full uppercase">
              Investor Portal
            </span>
          </div>

          {investSuccess && (
            <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-lg">
              {investSuccess}
            </div>
          )}

          <form onSubmit={handleInvestmentSubmit} className="space-y-4 pt-2">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                How much do you want to invest ($) *
              </label>
              <input 
                required
                type="number" 
                placeholder="e.g. 5000" 
                min="1"
                className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-base"
                value={investAmount}
                onChange={e => setInvestAmount(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Message / Term Notes for Founder (Optional)
              </label>
              <textarea 
                placeholder="Share your interest, feedback, or meeting availability..."
                rows="2"
                className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={investNote}
                onChange={e => setInvestNote(e.target.value)}
              ></textarea>
            </div>

            <div className="flex items-center gap-3">
              <button 
                type="submit" 
                disabled={investSubmitting}
                className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-2.5 rounded-lg text-sm transition shadow-sm disabled:opacity-50"
              >
                {investSubmitting ? 'Submitting Offer...' : 'Submit Investment Offer'}
              </button>
              {project.founderId?.email && (
                <a 
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(project.founderId.email)}&su=${encodeURIComponent(`Investment Interest in ${project.title}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-4 py-2.5 rounded-lg text-sm transition"
                >
                  Email Founder Directly
                </a>
              )}
            </div>
          </form>

          {/* Show the current investor's submitted investments for this project */}
          {project.investments && project.investments.some(inv => inv.investorId?._id === user?.id || inv.investorId === user?.id) && (
            <div className="border-t pt-4 mt-6">
              <h4 className="text-sm font-bold text-gray-800 mb-2">Your Proposed Investments:</h4>
              <div className="space-y-2">
                {project.investments
                  .filter(inv => inv.investorId?._id === user?.id || inv.investorId === user?.id)
                  .map((inv, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg border flex items-center justify-between text-sm">
                      <div>
                        <span className="font-bold text-gray-900">${inv.amount.toLocaleString()}</span>
                        {inv.note && <span className="text-gray-500 ml-2 italic">"{inv.note}"</span>}
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        inv.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                        inv.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {inv.status === 'Accepted' ? 'Accepted & Added to Raised' : inv.status}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FOUNDER MANAGEMENT SECTION: Accept / Reject Investment Proposals */}
      {isFounder && (
        <div className="bg-white p-8 border rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Founder Portal: Investment Proposals</h3>
              <p className="text-sm text-gray-500">
                Review investment offers from investors. Accepting an offer will automatically update your project's total raised funding!
              </p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase">
              Founder Actions
            </span>
          </div>

          {(!project.investments || project.investments.length === 0) ? (
            <div className="p-6 bg-gray-50 rounded-xl text-center text-gray-500 text-sm">
              No investment proposals have been submitted for this project yet.
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {project.investments.map(inv => {
                const investorName = inv.investorId?.name || 'Investor';
                const investorEmail = inv.investorId?.email;

                return (
                  <div key={inv._id} className="p-4 bg-gray-50 border rounded-xl flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-gray-900">
                          ${inv.amount.toLocaleString()}
                        </span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          inv.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                          inv.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {inv.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        Offered by <span className="font-semibold text-gray-800">{investorName}</span>
                        {investorEmail && (
                          <span className="ml-1 text-blue-600">({investorEmail})</span>
                        )}
                      </p>
                      {inv.note && (
                        <p className="text-xs text-gray-500 mt-1 italic">
                          Note: "{inv.note}"
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {inv.status === 'Pending' ? (
                        <>
                          <button 
                            onClick={() => handleUpdateInvestmentStatus(inv._id, 'Accepted')}
                            className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition shadow-sm"
                          >
                            Accept Investment
                          </button>
                          <button 
                            onClick={() => handleUpdateInvestmentStatus(inv._id, 'Rejected')}
                            className="bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold px-3 py-2 rounded-lg transition"
                          >
                            Decline
                          </button>
                        </>
                      ) : inv.status === 'Accepted' ? (
                        <span className="text-xs text-green-700 font-bold bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg">
                          ✓ Added to Raised Funds
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500 font-medium">
                          Declined
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Public Backers / Confirmed Investors */}
      {project.investments && project.investments.some(inv => inv.status === 'Accepted') && (
        <div className="bg-white p-6 border rounded-2xl shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-3">Project Backers & Investors</h3>
          <div className="flex flex-wrap gap-3">
            {project.investments
              .filter(inv => inv.status === 'Accepted')
              .map((inv, idx) => (
                <div key={idx} className="p-3 bg-green-50/70 border border-green-200 rounded-xl text-sm flex items-center gap-2">
                  <span className="font-bold text-gray-900">{inv.investorId?.name || 'Angel Investor'}</span>
                  <span className="text-xs bg-green-200 text-green-900 font-semibold px-2 py-0.5 rounded-full">
                    ${inv.amount.toLocaleString()} Backer
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;