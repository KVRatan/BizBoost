import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const FindTeammates = () => {
  const { user, token } = useAuth();
  const [students, setStudents] = useState([]);
  const [skillFilter, setSkillFilter] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/users');
        const data = await res.json();
        // Remove self from the list
        const filtered = Array.isArray(data) ? data.filter(u => u._id !== user?.id) : [];
        setStudents(filtered);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStudents();
  }, [user]);

  const handleRequest = (studentId) => {
    // In a real app, this would send an API request to create a team invitation.
    alert('Request sent to the student!');
  };

  const displayedStudents = students.filter(s => {
    if (!skillFilter) return true;
    const skills = s.skills || [];
    return skills.some(skill => skill.toLowerCase().includes(skillFilter.toLowerCase()));
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Find Teammates</h1>
      
      <div className="mb-6">
        <input 
          type="text" 
          placeholder="Filter by skill (e.g. React, Node...)" 
          className="w-full md:w-1/2 p-2 border rounded"
          value={skillFilter}
          onChange={e => setSkillFilter(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedStudents.map(student => (
          <div key={student._id} className="bg-white p-6 border rounded-xl shadow-sm">
            <h2 className="text-xl font-bold mb-1">{student.name}</h2>
            <p className="text-sm text-gray-500 mb-3">{student.role}</p>
            
            <div className="mb-4">
              <h3 className="text-sm font-semibold mb-1">Skills:</h3>
              <div className="flex flex-wrap gap-2">
                {student.skills && student.skills.length > 0 ? (
                  student.skills.map((skill, index) => (
                    <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">{skill}</span>
                  ))
                ) : (
                  <span className="text-xs text-gray-400">No skills listed</span>
                )}
              </div>
            </div>

            <button 
              onClick={() => handleRequest(student._id)}
              className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
            >
              Request to Join Team
            </button>
          </div>
        ))}
        {displayedStudents.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-8">
            No students found matching the criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default FindTeammates;
