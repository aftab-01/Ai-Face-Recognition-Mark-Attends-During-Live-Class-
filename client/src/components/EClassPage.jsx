import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import Webcam from './Webcam';

function EClassPage({ userType }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isClassStarted, setIsClassStarted] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [userId, setUserId] = useState('TEACHER_1'); // This should come from context or props
  const [sessionId, setSessionId] = useState(null); // To store class session ID
  const [classSession, setClassSession] = useState(null); // To store class session data
  const [checkingSession, setCheckingSession] = useState(false); // To show loading state when checking session
  const [isWebcamOn, setIsWebcamOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);

  useEffect(() => {
    // Simulate loading time for the entire page, including models and data
    const timer = setTimeout(() => {
      setIsLoading(false);
      // Only show class message for students or when class is started by teacher
      if (userType === 'student' || isClassStarted) {
        toast.info("Welcome to E-Class!", { autoClose: 4000 });
      }
    }, 3000); // Adjust this duration as needed

    // Fetch documents for the teacher
    fetchDocuments();
    
    // Check for active class session
    checkActiveClassSession();

    return () => clearTimeout(timer);
  }, [userType, isClassStarted]);

  // Poll for active class session every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isClassStarted && userType === 'student') {
        checkActiveClassSession();
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [isClassStarted, userType]);

  const fetchDocuments = async () => {
    try {
      // In a real application, use the actual teacher ID from context
      const response = await axios.get(`http://localhost:8000/getDocuments/${userId}`);
      setDocuments(response.data.documents);
    } catch (err) {
      console.error('Error fetching documents:', err);
    }
  };

  const checkActiveClassSession = async () => {
    // For now, we'll use a placeholder teacher ID
    // In a real application, this would come from context or props
    const teacherId = 'TEACHER_1';
    
    try {
      setCheckingSession(true);
      const response = await axios.get(`http://localhost:8000/getActiveClassSession/${teacherId}`);
      if (response.data.session) {
        setClassSession(response.data.session);
        setIsClassStarted(true);
      }
    } catch (err) {
      // No active session found or error occurred
      console.log('No active class session found');
    } finally {
      setCheckingSession(false);
    }
  };

  const handleStartClass = async () => {
    // For teachers, start a new class session
    if (userType === 'teacher') {
      // Show a prompt for the teacher to enter the subject
      const enteredSubject = prompt('Enter the subject for this class session:');
      if (!enteredSubject) {
        alert('Subject is required to start a class session');
        return;
      }

      try {
        // Start a new class session
        const response = await axios.post('http://localhost:8000/startClassSession', {
          teacherId: userId,
          subject: enteredSubject
        });

        console.log(response.data.message);
        toast.success(response.data.message, { autoClose: 3000 });
        
        // Set the class as started
        setIsClassStarted(true);
        
        // Set the class session data and ID
        setClassSession({
          subject: enteredSubject,
          startTime: new Date().toISOString()
        });
        setSessionId(response.data.sessionId);
      } catch (err) {
        console.error('Error starting class session:', err);
        const errorMessage = err.response?.data?.error || 'Failed to start class session';
        toast.error(errorMessage, { autoClose: 3000 });
      }
    }
    // For students, join the existing class session
    else {
      try {
        // In a real application, we would get the session ID from the teacher
        // For now, we'll just set the state to started
        setIsClassStarted(true);
        toast.success("You've joined the class!", { autoClose: 3000 });
      } catch (err) {
        console.error('Error joining class:', err);
        toast.error("Failed to join class. Please try again.", { autoClose: 3000 });
      }
    }
  };

  const handleEndClass = async () => {
    if (userType === 'teacher' && sessionId) {
      try {
        // End the class session
        const response = await axios.post(`http://localhost:8000/endClassSession/${sessionId}`);
        
        console.log(response.data.message);
        toast.success(response.data.message, { autoClose: 3000 });
        
        // Reset the class state
        setIsClassStarted(false);
        setClassSession(null);
        setSessionId(null);
      } catch (err) {
        console.error('Error ending class session:', err);
        const errorMessage = err.response?.data?.error || 'Failed to end class session';
        toast.error(errorMessage, { autoClose: 3000 });
      }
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

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const webcamRef = useRef();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white p-8">
        <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-500 mb-6"></div>
        <p className="text-xl font-semibold mb-2">Loading E-Class...</p>
        <p className="text-gray-400">Please wait while we prepare your session.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col lg:flex-row p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-0 lg:space-x-6 mt-20">
      {/* Class Start/End Buttons for Teachers */}
      {userType === 'teacher' && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-10 flex gap-2">
          {!isClassStarted ? (
            <button
              onClick={handleStartClass}
              disabled={checkingSession}
              className={`px-6 py-3 text-white font-bold rounded-lg shadow-lg transition duration-300 ${
                checkingSession
                  ? 'bg-gray-500 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {checkingSession ? 'Checking Session...' : 'Start Class'}
            </button>
          ) : (
            <button
              onClick={handleEndClass}
              className="px-6 py-3 text-white font-bold rounded-lg shadow-lg transition duration-300 bg-red-600 hover:bg-red-700"
            >
              End Class
            </button>
          )}
        </div>
      )}
      
      {/* Class Session Info */}
      {isClassStarted && classSession && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-10 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse"></div>
            <span className="font-bold">LIVE</span>
            <span className="mx-2">|</span>
            <span>{classSession.subject}</span>
            <span className="mx-2">|</span>
            <span>Started at {formatTime(classSession.startTime)}</span>
          </div>
        </div>
      )}
      
      {/* Class Not Started Message for Students */}
      {userType === 'student' && !isClassStarted && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="bg-gray-800 p-8 rounded-xl shadow-2xl text-center">
            <h2 className="text-2xl font-bold mb-4">Class Not Started</h2>
            <p className="text-gray-300">Please wait for your teacher to start the class.</p>
            <div className="mt-4">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
              <p className="text-gray-400 text-sm mt-2">Checking for active class session...</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Blurred Overlay when Class Not Started for Students */}
      {userType === 'student' && !isClassStarted && (
        <div className="absolute inset-0 bg-black bg-opacity-70 backdrop-blur-sm z-5 rounded-xl"></div>
      )}
      
      {/* Left Panel: Teacher's Lecture Video */}
      <div className="flex-1 lg:w-2/3 bg-gray-800 rounded-xl shadow-2xl p-4 sm:p-6 flex flex-col overflow-hidden">
          <div className="relative w-full aspect-video bg-black rounded-lg mb-4 flex items-center justify-center">
              {/* Teacher's Webcam Feed */}
              {(userType === 'teacher' && isClassStarted) ? (
                  // Teacher's view - show their own webcam as the main lecture feed
                  <div className="w-full h-full">
                      <Webcam enableAttendanceMarking={false} />
                  </div>
              ) : (userType === 'student' && isClassStarted) ? (
                  // Student's view - show teacher's webcam as the main lecture feed
                  // For now, we'll show a placeholder since we don't have a way to stream teacher's video
                  <div className="w-full h-full flex items-center justify-center text-white">
                      <div className="text-center">
                          <div className="w-24 h-24 bg-gray-700 rounded-full mx-auto mb-4 flex items-center justify-center">
                              <span className="text-4xl">👩‍🏫</span>
                          </div>
                          <h3 className="text-xl font-bold mb-2">Teacher Lecture</h3>
                          <p className="text-gray-300">Teacher's lecture is being streamed here</p>
                      </div>
                  </div>
              ) : (
                  <div className="text-center">
                      <h2 className="text-2xl font-bold mb-4">Waiting for Teacher to Start Class</h2>
                      <p className="text-gray-300">Please wait for your teacher to start the class.</p>
                  </div>
              )}
              
              {/* LIVE Indicator */}
              <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                  LIVE
              </div>
              
              {/* Teacher Name */}
              <div className="absolute bottom-4 right-4 bg-gray-700 bg-opacity-75 text-white px-3 py-1 rounded-md text-xs">
                  Teacher: Ms. Sarah Khan
              </div>
          </div>
        
        {/* Shared Documents Section */}
        <div className="mb-6 bg-gray-700 rounded-lg p-4">
          <h3 className="text-lg sm:text-xl font-semibold mb-3">Shared Documents</h3>
          {documents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-40 overflow-y-auto">
              {documents.map((doc, index) => (
                <div key={index} className="bg-gray-600 p-3 rounded flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">{doc.name}</h4>
                    <p className="text-xs text-gray-300">{formatDate(doc.uploadedAt)}</p>
                  </div>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-purple-600 hover:bg-purple-700 text-white text-xs py-1 px-2 rounded"
                  >
                    View
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No documents shared yet.</p>
          )}
        </div>
        
        {/* Conditional rendering based on class status and user type */}
        {(userType === 'teacher' || isClassStarted) && (
          <div className="flex-grow bg-gray-700 rounded-lg p-3 sm:p-4 overflow-auto">
            <h3 className="text-lg sm:text-xl font-semibold mb-3">Class Discussion / Q&A</h3>
            <div className="space-y-2 text-sm text-gray-300 h-32 sm:h-48 overflow-y-auto custom-scrollbar">
              <p><span className="font-bold text-blue-300">Student A:</span> Can you explain that last point again?</p>
              <p><span className="font-bold text-green-300">Teacher:</span> Sure, let's revisit the concept of React Hooks.</p>
              <p><span className="font-bold text-blue-300">Student B:</span> My microphone isn't working, can I type my question?</p>
              <p><span className="font-bold text-yellow-300">Student C:</span> Great lecture, very clear!</p>
              <p><span className="font-bold text-blue-300">Student A:</span> Thanks!</p>
              <p><span className="font-bold text-green-300">Teacher:</span> Absolutely, Student B. Feel free to type anything in the chat.</p>
              <p><span className="font-bold text-blue-300">Student D:</span> The code example was really helpful.</p>
              <p><span className="font-bold text-purple-300">Admin:</span> Reminder: Please keep your cameras on for attendance.</p>
            </div>
            <div className="mt-4 flex">
              <input
                type="text"
                placeholder="Type your message..."
                className="flex-grow p-2 rounded-lg bg-gray-800 border border-gray-600 text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
              />
              <button className="ml-2 px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition duration-200">
                Send
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Panel: User Webcam for Face Recognition */}
      {(userType === 'teacher' || isClassStarted) && (
          <div className="w-full lg:w-1/3 flex flex-col items-center bg-gray-800 rounded-xl shadow-2xl p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-center">
                  {userType === 'teacher' ? 'Your Camera (Teaching)' : 'Your Camera (Attendance)'}
              </h2>
              <div className="relative w-full max-w-[600px] aspect-[4/3] rounded-lg overflow-hidden bg-black flex items-center justify-center">
                  <Webcam ref={webcamRef} enableAttendanceMarking={true} onToggleWebcam={setIsWebcamOn} onToggleMic={setIsMicOn} />
              </div>
              <div className="mt-4 text-center text-sm text-gray-400">
                  <p>{userType === 'teacher'
                      ? 'Students can see your video feed in the main lecture area.'
                      : 'Please keep your face visible for attendance tracking.'}</p>
              </div>
              {/* Webcam Controls for Students */}
              {userType === 'student' && isClassStarted && (
                  <div className="mt-4 flex space-x-4">
                      <button
                          className="px-4 py-2 bg-red-600 text-white font-semibold rounded-md shadow-sm hover:bg-red-700 transition duration-300 ease-in-out text-base"
                          onClick={() => webcamRef.current.toggleMic()}
                      >
                          {isMicOn ? 'Mute Mic' : 'Unmute Mic'}
                      </button>
                      <button
                          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md shadow-sm hover:bg-blue-700 transition duration-300 ease-in-out text-base"
                          onClick={() => webcamRef.current.toggleWebcam()}
                      >
                          {isWebcamOn ? 'Turn Off Camera' : 'Turn On Camera'}
                      </button>
                  </div>
              )}
          </div>
      )}
    </div>
  );
}

export default EClassPage;