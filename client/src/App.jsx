import { useState } from 'react';
// Remove unused imports if they are not used directly in App.js
// import reactLogo from './assets/react.svg';
// import viteLogo from '/vite.svg';
// import './App.css'; // Keep if you have global CSS, otherwise remove
// import Webcam from './components/Webcam'; // Webcam is now wrapped by VirtualClassroomPage
// import { MainSection } from './components/MainSection'; // Assumed to be part of LandingPage
// import { FeaturesSection } from './components/FeaturesSection'; // Not used in provided routes
// import { TechStackSection } from './components/TechStackSection'; // Assumed to be part of LandingPage
// import { Footer } from './components/Footer'; // Not used in provided routes

import { Navbar } from './components/Navbar';
import { Register } from './components/Register';
import { Login } from './components/Login';
import AttendancePage from './components/AttendancePage';
import VirtualClassroomPage from './components/VirtualClassroomPage'; // Import the new VirtualClassroomPage
import EClassPage from './components/EClassPage'; // Import the new EClassPage
import { LandingPage } from './components/LandingPage'; // Your LandingPage component
import TeacherDashboard from './components/TeacherDashboard'; // Teacher Dashboard component
import About from './components/About'; // About page component
import Contact from './components/Contact'; // Contact page component

import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify'; // Import ToastContainer
import 'react-toastify/dist/ReactToastify.css'; // Import toastify CSS

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState(''); // Changed from studentName to userName
  const [userId, setUserId] = useState(''); // Changed from studentRollId to userId
  const [userType, setUserType] = useState(''); // New state for user type

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserName('');
    setUserId('');
    setUserType('');
  };

  return (
    <Router>
      {/* ToastContainer should be rendered once at a high level in your app */}
      <ToastContainer />

      <Navbar isLoggedIn={isLoggedIn} studentName={userName} userType={userType} handleLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              userType === 'teacher' ? (
                <TeacherDashboard />
              ) : (
                <AttendancePage studentRollId={userId} />
              )
            ) : (
              <Login
                setUserName={setUserName}
                setIsLoggedIn={setIsLoggedIn}
                setUserId={setUserId}
                setUserType={setUserType}
              />
            )
          }
        />
        {/* Route for E-Class - only accessible when logged in */}
        <Route path="/e-class" element={isLoggedIn ? <EClassPage userType={userType} userId={userId} /> : <Login setUserName={setUserName} setIsLoggedIn={setIsLoggedIn} setUserId={setUserId} setUserType={setUserType} />} />
        {/* Route for attendance marking - only accessible when logged in */}
        <Route path="/webcam" element={isLoggedIn ? <VirtualClassroomPage userType={userType} userId={userId} /> : <Login setUserName={setUserName} setIsLoggedIn={setIsLoggedIn} setUserId={setUserId} setUserType={setUserType} />} />
        {/* Teacher Dashboard Route */}
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
        {/* About and Contact routes */}
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        {/* Add other routes as needed, e.g., /dashboard, /features, /courses, etc. */}
      </Routes>
      {/* If you have a global footer, you might render it here */}
      {/* <Footer /> */}
    </Router>
  );
}

export default App;