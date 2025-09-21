import React, { useState } from 'react';
import logoImage from '/placeholder.jpg'; // Assuming this path is correct for your logo
import { Link } from 'react-router-dom';

export const Navbar = ({ isLoggedIn, studentName, userType, handleLogout }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className='bg-gradient-to-br from-gray-900 to-black h-20 w-full fixed top-0 left-0 z-50 flex items-center justify-between px-4 sm:px-6 lg:px-8 shadow-lg border-b border-blue-500'>
      {/* Brand Logo/Name */}
      <Link to="/" className='flex items-center'>
        {/* You could add a small logo image here if you have one, next to the text */}
        {/* <img src={logoImage} alt="AttendX Logo" className="h-8 w-8 mr-2" /> */}
        <div className='text-3xl sm:text-4xl font-bold tracking-wide'>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">AI-E.CLASS</span>
        </div>
      </Link>

      {/* Mobile Menu Button (Hamburger) */}
      <div className='md:hidden'>
        <button
          className='text-white focus:outline-none focus:ring-2 focus:ring-white rounded-md p-1'
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen ? "true" : "false"}
          aria-label="Toggle navigation"
        >
          <svg
            xmlns='http://www.w3.org/2000/svg'
            className='h-7 w-7'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'
          >
            {menuOpen ? (
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
            ) : (
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M4 6h16M4 12h16M4 18h16' />
            )}
          </svg>
        </button>
      </div>

      {/* Desktop Navigation Links */}
      <div className='hidden md:flex items-center space-x-6'>
        {isLoggedIn ? (
          <div className='flex items-center space-x-3'>
            <img
              src={logoImage} // Placeholder image for user avatar
              alt={`Avatar for ${studentName}`}
              className='h-10 w-10 rounded-full border-2 border-white object-cover'
            />
            <p className='text-white text-lg font-medium'>{studentName}</p>
            {/* Show different navigation links based on user type */}
            <NavLink to="/">Home</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            {userType === 'teacher' ? (
              <>
                <Link to="/teacher-dashboard" className='text-white hover:text-blue-200 transition-colors duration-200 text-lg font-medium'>
                  Dashboard
                </Link>
                <Link to="/e-class" className='text-white hover:text-blue-200 transition-colors duration-200 text-lg font-medium'>
                  E-Class
                </Link>
                <button
                  className='px-4 py-2 bg-red-600 text-white font-semibold rounded-md shadow-sm hover:bg-red-700 transition duration-300 ease-in-out text-base'
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/e-class" className='text-white hover:text-blue-200 transition-colors duration-200 text-lg font-medium'>
                  E-Class
                </Link>
                <Link to="/webcam" className='text-white hover:text-blue-200 transition-colors duration-200 text-lg font-medium'>
                  Mark Attends
                </Link>
                <Link to="/dashboard" className='text-white hover:text-blue-200 transition-colors duration-200 text-lg font-medium'>
                  Dashboard
                </Link>
                <button
                  className='px-4 py-2 bg-red-600 text-white font-semibold rounded-md shadow-sm hover:bg-red-700 transition duration-300 ease-in-out text-base'
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        ) : (
          <div className='flex items-center space-x-4'>
            <NavLink to="/">Home</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink to="/register">Register</NavLink>
            <NavLink to="/login" primary>Sign In</NavLink>
          </div>
        )}
      </div>

      {/* Mobile Menu Dropdown (Conditionally rendered) */}
      <div className={`absolute top-20 left-0 w-full bg-gray-900 shadow-lg py-4 md:hidden transform transition-transform duration-300 ease-in-out border-b border-blue-500 ${menuOpen ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'}`}>
        <div className='flex flex-col items-center space-y-4'>
          {isLoggedIn ? (
            <>
              <div className='flex items-center space-x-3'>
                <img
                  src={logoImage} // Placeholder image for user avatar
                  alt={`Avatar for ${studentName}`}
                  className='h-12 w-12 rounded-full border-2 border-white object-cover'
                />
                <p className='text-white text-xl font-medium'>{studentName}</p>
              </div>
              <MobileNavLink to="/" onClick={() => setMenuOpen(false)}>Home</MobileNavLink>
              <MobileNavLink to="/about" onClick={() => setMenuOpen(false)}>About</MobileNavLink>
              <MobileNavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</MobileNavLink>
              {userType === 'teacher' ? (
                <>
                  <MobileNavLink to="/teacher-dashboard" onClick={() => setMenuOpen(false)}>Dashboard</MobileNavLink>
                  <MobileNavLink to="/e-class" onClick={() => setMenuOpen(false)}>E-Class</MobileNavLink>
                  <button
                    className='w-4/5 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition duration-300 text-lg'
                    onClick={() => {
                      setMenuOpen(false); // Close menu on logout click
                      handleLogout(); // Call the logout function
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <MobileNavLink to="/e-class" onClick={() => setMenuOpen(false)}>E-Class</MobileNavLink>
                  <MobileNavLink to="/webcam" onClick={() => setMenuOpen(false)}>Mark Attends</MobileNavLink>
                  <MobileNavLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</MobileNavLink>
                  <button
                    className='w-4/5 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition duration-300 text-lg'
                    onClick={() => {
                      setMenuOpen(false); // Close menu on logout click
                      handleLogout(); // Call the logout function
                    }}
                  >
                    Logout
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <MobileNavLink to="/" onClick={() => setMenuOpen(false)}>Home</MobileNavLink>
              <MobileNavLink to="/about" onClick={() => setMenuOpen(false)}>About</MobileNavLink>
              <MobileNavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</MobileNavLink>
              <MobileNavLink to="/register" onClick={() => setMenuOpen(false)}>Register</MobileNavLink>
              <MobileNavLink to="/login" primary onClick={() => setMenuOpen(false)}>Sign In</MobileNavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

// Reusable NavLink component for desktop
const NavLink = ({ to, children, primary = false }) => (
  <Link
    to={to}
    className={`px-4 py-2 rounded-md font-semibold text-base transition duration-200 ease-in-out
      ${primary ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow' : 'text-white hover:text-blue-400'}
      focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75`}
  >
    {children}
  </Link>
);

// Reusable NavLink component for mobile
const MobileNavLink = ({ to, children, primary = false, onClick }) => (
  <Link
    to={to}
    className={`block w-4/5 text-center px-6 py-3 rounded-lg font-semibold text-lg transition duration-200 ease-in-out
      ${primary ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow-md' : 'text-white hover:bg-blue-500'}
      focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75`}
    onClick={onClick}
  >
    {children}
  </Link>
);