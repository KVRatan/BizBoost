import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CreateProjectForm = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    elevatorPitch: '',
    techStack: '',
    requirements: '',
    fundingGoal: 0,
    stage: 'Concept'
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [documentFile, setDocumentFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const handleImageChange = (e) => {
    if (e.target.files) {
      setImageFiles(Array.from(e.target.files));
    }
  };

  const handleDocumentChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setDocumentFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);

    try {
      const title = formData.title ? formData.title.trim() : '';

      // Regex checks for letters and spaces only
      const textOnlyRegex = /^[A-Za-z\s]+$/;

      if (!title) {
        throw new Error('Title is required.');
      }

      if (!textOnlyRegex.test(title)) {
        throw new Error('Title must contain only letters and spaces (no numbers or special characters).');
      }

      const data = new FormData();
      data.append('title', title);
      data.append('description', formData.description);
      data.append('elevatorPitch', formData.elevatorPitch);
      data.append('techStack', formData.techStack);
      data.append('requirements', formData.requirements);
      data.append('fundingGoal', formData.fundingGoal);
      data.append('stage', formData.stage);

      // Append images
      imageFiles.forEach((file) => {
        data.append('images', file);
      });

      // Append document
      if (documentFile) {
        data.append('document', documentFile);
      }

      const res = await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: data
      });

      const responseData = await res.json();

      if (res.ok) {
        setStatusMessage({ type: 'success', text: 'Project pitched successfully! Your idea is now live.' });
        alert('Project added successfully! You now have Founder privileges.');
        navigate('/');
      } else {
        const errorText = responseData.message || responseData.error || 'Server error occurred';
        setStatusMessage({ type: 'error', text: `Failed to add project: ${errorText}` });
        alert(`Failed to add project: ${errorText}`);
      }
    } catch (err) {
      console.error('Pitch project error:', err);
      // Handles both validation errors and network/runtime exceptions
      const errorMessage = err.message || 'Network or server error while submitting project.';
      setStatusMessage({ type: 'error', text: errorMessage });
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!token) return <div className="text-center mt-10">Please log in to pitch a project.</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 border rounded-xl shadow-sm">
      <h2 className="text-2xl font-bold mb-2">Pitch a New Project</h2>
      <p className="text-gray-500 mb-6 text-sm">
        Share your vision with collaborators, mentors, and investors. Pitching promotes your account to Student Founder!
      </p>

      {statusMessage && (
        <div
          className={`p-4 rounded mb-6 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Project Title *</label>
          <input
            required
            type="text"
            pattern="^[A-Za-z\s]+$"
            title="Only letters and spaces are allowed."
            placeholder="e.g. EcoCharge, BizBoost"
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">One-line Pitch / Elevator Pitch</label>
          <input
            type="text"
            placeholder="A short punchy summary of what you are solving"
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.elevatorPitch}
            onChange={(e) => setFormData({ ...formData, elevatorPitch: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Description & Problem Statement *</label>
          <textarea
            required
            placeholder="Explain the problem, your solution, target market, and value proposition..."
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            rows="4"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Tech Stack * (comma separated)</label>
          <input
            required
            type="text"
            placeholder="e.g. React, Node.js, Python, MongoDB"
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.techStack}
            onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Stage</label>
            <select
              className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.stage}
              onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
            >
              <option value="Concept">Concept</option>
              <option value="Prototype">Prototype</option>
              <option value="MVP">MVP</option>
              <option value="Early Traction">Early Traction</option>
              <option value="Scaling">Scaling</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Funding Goal ($)</label>
            <input
              type="number"
              placeholder="e.g. 5000"
              className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.fundingGoal}
              onChange={(e) => setFormData({ ...formData, fundingGoal: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Who are you looking for? (Requirements)</label>
          <textarea
            placeholder="e.g. Frontend developer skilled in React, or UX designer for prototype testing"
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            rows="2"
            value={formData.requirements}
            onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
          ></textarea>
        </div>

        {/* Media & Images Upload */}
        <div className="border-t pt-4">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Project Pictures (one or multiple)
          </label>
          <p className="text-xs text-gray-500 mb-2">Upload product mockups, architecture diagrams, or screenshots.</p>
          <input
            type="file"
            multiple
            accept="image/*"
            className="w-full p-2 border rounded-lg text-sm bg-gray-50"
            onChange={handleImageChange}
          />
          {imageFiles.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {imageFiles.map((file, idx) => (
                <span key={idx} className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full border border-blue-200">
                  📷 {file.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Pitch Document Upload */}
        <div className="border-t pt-4">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Pitch Document / Deck
          </label>
          <p className="text-xs text-gray-500 mb-2">Upload your pitch deck, executive summary, or business plan (PDF, DOC, PPTX).</p>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
            className="w-full p-2 border rounded-lg text-sm bg-gray-50"
            onChange={handleDocumentChange}
          />
          {documentFile && (
            <p className="mt-2 text-xs text-gray-700 font-medium">
              📄 Attached: <span className="text-blue-600">{documentFile.name}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3.5 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {loading ? 'Submitting Pitch...' : 'Launch Pitch & Become Founder'}
        </button>
      </form>
    </div>
  );
};

export default CreateProjectForm;