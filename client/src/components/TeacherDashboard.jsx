import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TeacherDashboard = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [documents, setDocuments] = useState([]);
  const [showDocumentForm, setShowDocumentForm] = useState(false);
  const [documentName, setDocumentName] = useState('');
  const [documentUrl, setDocumentUrl] = useState('');
  const [documentDescription, setDocumentDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [userId, setUserId] = useState(''); // This should be passed from the parent component or context
  const [subject, setSubject] = useState(''); // For class session subject
  const [startingClass, setStartingClass] = useState(false); // For class session loading state
  const [activeClassSession, setActiveClassSession] = useState(null); // To store active class session data
  const [checkingSession, setCheckingSession] = useState(false); // To show loading state when checking session

  useEffect(() => {
    // In a real application, this would come from context or props
    // For now, we'll use a placeholder
    setUserId('TEACHER_1'); // Placeholder - in real app this would come from login context
    fetchStudentsAttendance();
    fetchDocuments();
    checkActiveClassSession();
  }, []);

  // Poll for active class session every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      checkActiveClassSession();
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, []);

  const fetchStudentsAttendance = async () => {
    try {
      setLoading(true);
      // Fetch all students with their attendance data
      const response = await axios.get('http://localhost:8000/getAllStudentsAttendance');
      setStudents(response.data.students);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching students attendance:', err);
      setError('Failed to fetch students attendance data');
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      // In a real application, use the actual teacher ID from context
      const response = await axios.get(`http://localhost:8000/getDocuments/${userId}`);
      setDocuments(response.data.documents);
    } catch (err) {
      console.error('Error fetching documents:', err);
    }
  };

  const generateDummyAttendance = async () => {
    try {
      setGenerating(true);
      // Generate dummy attendance data
      const response = await axios.post('http://localhost:8000/generateDummyAttendance');
      console.log(response.data.message);
      
      // Refresh the attendance data after generating dummy data
      await fetchStudentsAttendance();
      setGenerating(false);
    } catch (err) {
      console.error('Error generating dummy attendance:', err);
      setError('Failed to generate dummy attendance data');
      setGenerating(false);
    }
  };

  const handleDocumentUpload = async (e) => {
    e.preventDefault();
    try {
      setUploading(true);
      // In a real application, use the actual teacher ID from context
      const response = await axios.post(`http://localhost:8000/uploadDocument/${userId}`, {
        name: documentName,
        url: documentUrl,
        description: documentDescription
      });
      
      // Add the new document to the state
      setDocuments([...documents, response.data.document]);
      
      // Reset form fields
      setDocumentName('');
      setDocumentUrl('');
      setDocumentDescription('');
      setShowDocumentForm(false);
      setUploading(false);
      
      console.log('Document uploaded successfully');
    } catch (err) {
      console.error('Error uploading document:', err);
      setUploading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const checkActiveClassSession = async () => {
    // For now, we'll use a placeholder teacher ID
    // In a real application, this would come from context or props
    const teacherId = 'TEACHER_1';
    
    try {
      setCheckingSession(true);
      const response = await axios.get(`http://localhost:8000/getActiveClassSession/${teacherId}`);
      if (response.data.session) {
        setActiveClassSession(response.data.session);
      } else {
        setActiveClassSession(null);
      }
    } catch (err) {
      // No active session found or error occurred
      console.log('No active class session found');
      setActiveClassSession(null);
    } finally {
      setCheckingSession(false);
    }
  };

  const handleEndClass = async () => {
    if (activeClassSession) {
      try {
        // End the class session
        const response = await axios.post(`http://localhost:8000/endClassSession/${activeClassSession.sessionId}`);
        
        console.log(response.data.message);
        alert(response.data.message);
        
        // Reset the class session state
        setActiveClassSession(null);
      } catch (err) {
        console.error('Error ending class session:', err);
        const errorMessage = err.response?.data?.error || 'Failed to end class session';
        alert(errorMessage);
      }
    }
  };

  const handleStartEClass = async () => {
    // Show a prompt for the teacher to enter the subject
    const enteredSubject = prompt('Enter the subject for this class session:');
    if (!enteredSubject) {
      alert('Subject is required to start a class session');
      return;
    }

    try {
      setStartingClass(true);
      // Start a new class session
      const response = await axios.post('http://localhost:8000/startClassSession', {
        teacherId: userId,
        subject: enteredSubject
      });

      console.log(response.data.message);
      alert(response.data.message);
      
      // Redirect to E-class page after successfully starting the session
      window.location.href = '/e-class';
    } catch (err) {
      console.error('Error starting class session:', err);
      const errorMessage = err.response?.data?.error || 'Failed to start class session';
      alert(errorMessage);
    } finally {
      setStartingClass(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Teacher Dashboard</h1>
      
      {/* Active Class Session Info */}
      {activeClassSession && (
        <div className="mb-6 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse"></div>
              <span className="font-bold">LIVE</span>
              <span className="mx-2">|</span>
              <span>{activeClassSession.subject}</span>
              <span className="mx-2">|</span>
              <span>Started at {formatDate(activeClassSession.startTime)}</span>
            </div>
            <span className="text-sm">You already have an active class session</span>
          </div>
        </div>
      )}
      
      {/* Start/End E-Class Buttons */}
      <div className="mb-6 flex gap-4">
        {!activeClassSession ? (
          <button
            onClick={handleStartEClass}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
          >
            Start E-Class
          </button>
        ) : (
          <button
            onClick={handleEndClass}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          >
            End E-Class
          </button>
        )}
        
        <button
          onClick={fetchStudentsAttendance}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          disabled={generating}
        >
          Refresh Data
        </button>
        
        <button
          onClick={generateDummyAttendance}
          className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
          disabled={generating}
        >
          {generating ? 'Generating...' : 'Data'}
        </button>
      </div>

      {/* Document Sharing Section */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Shared Documents</h2>
          <button
            onClick={() => setShowDocumentForm(!showDocumentForm)}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
          >
            {showDocumentForm ? 'Cancel' : 'Share Document'}
          </button>
        </div>

        {/* Document Upload Form */}
        {showDocumentForm && (
          <div className="bg-gray-100 p-6 rounded-lg mb-6">
            <h3 className="text-xl font-bold mb-4">Share a New Document</h3>
            <form onSubmit={handleDocumentUpload}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="documentName">
                  Document Name
                </label>
                <input
                  type="text"
                  id="documentName"
                  value={documentName}
                  onChange={(e) => setDocumentName(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="documentUrl">
                  Document URL
                </label>
                <input
                  type="url"
                  id="documentUrl"
                  value={documentUrl}
                  onChange={(e) => setDocumentUrl(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="documentDescription">
                  Description
                </label>
                <textarea
                  id="documentDescription"
                  value={documentDescription}
                  onChange={(e) => setDocumentDescription(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  rows="3"
                ></textarea>
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  disabled={uploading}
                >
                  {uploading ? 'Uploading...' : 'Share Document'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Documents List */}
        {documents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc, index) => (
              <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="bg-purple-600 px-6 py-4">
                  <h3 className="text-xl font-bold text-white">{doc.name}</h3>
                </div>
                <div className="px-6 py-4">
                  <p className="text-gray-700 mb-2">{doc.description || 'No description provided'}</p>
                  <p className="text-sm text-gray-500 mb-4">
                    Uploaded: {formatDate(doc.uploadedAt)}
                  </p>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold py-2 px-4 rounded inline-block"
                  >
                    View Document
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-100 p-6 rounded-lg text-center">
            <p className="text-gray-700">No documents shared yet.</p>
          </div>
        )}
      </div>

      {/* Students Attendance Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Student Attendance</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map((student) => (
            <div key={student.rollId} className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="bg-blue-600 px-6 py-4">
                <h2 className="text-xl font-bold text-white">{student.name}</h2>
                <p className="text-blue-200">Roll ID: {student.rollId}</p>
              </div>
              
              <div className="px-6 py-4">
                <h3 className="text-lg font-semibold mb-2">Attendance Records</h3>
                
                {student.attendance.length === 0 ? (
                  <p className="text-gray-500">No attendance records found</p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {student.attendance.map((record, index) => (
                      <div key={index} className="flex justify-between items-center border-b pb-2">
                        <span>{formatDate(record.date)}</span>
                        <span className={`px-2 py-1 rounded text-sm font-semibold ${
                          record.status === 'Present'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {record.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;