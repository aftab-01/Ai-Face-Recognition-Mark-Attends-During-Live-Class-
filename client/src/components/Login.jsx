import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


export const Login = ({ setUserName, setIsLoggedIn, setUserId, setUserType }) => {
    const [rollId, setRollId] = useState('');
    const [password, setPassword] = useState('');
    const [userTypeLogin, setUserTypeLogin] = useState('student'); // New state for login user type
  
    const handleLogin = async () => {
      try {
        const response = await axios.post('http://localhost:8000/login', {
          rollId,
          password,
          userType: userTypeLogin
        });
  
        const { message, userName, userId, userType, studentName, studentRollId } = response.data;
        toast.success(message);
  
        // Set user data based on user type
        if (userType === 'teacher') {
          setUserName(userName); // Set the teacher's name
          setUserId(userId); // Set the teacher's ID
        } else {
          setUserName(studentName); // Set the student's name
          setUserId(studentRollId); // Set the student's roll ID
        }
        
        setUserType(userType || userTypeLogin); // Set user type
        setIsLoggedIn(true); // Set login state
  
      } catch (error) {
        console.error(error);
        toast.error('Login failed. Please check your credentials.');
      }
    };
  
  return (
    <div className='flex justify-center mt-12 mb-8'>
      <div className='flex flex-col w-full max-w-md bg-gradient-to-br from-gray-900 to-black border-2 border-blue-500 rounded-2xl p-6 shadow-2xl'>
        <h2 className='text-3xl font-bold text-center text-white mb-2'>Welcome Back</h2>
        <p className='text-gray-400 text-center mb-6'>Sign in to your account</p>
        
        {/* User Type Selection */}
        <div className='flex flex-col mb-6'>
          <label className='text-white text-lg mb-3'>Login As</label>
          <div className='flex space-x-4'>
            <button
              className={`flex-1 py-3 rounded-lg transition-all duration-300 ${
                userTypeLogin === 'student'
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
              onClick={() => setUserTypeLogin('student')}
            >
              Student
            </button>
            <button
              className={`flex-1 py-3 rounded-lg transition-all duration-300 ${
                userTypeLogin === 'teacher'
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
              onClick={() => setUserTypeLogin('teacher')}
            >
              Teacher
            </button>
          </div>
        </div>

        <div className='flex flex-col mb-5'>
          <label className='text-white text-lg mb-2'>
            {userTypeLogin === 'teacher' ? 'Teacher ID' : 'Roll ID'}
          </label>
          <input
            className='w-full h-[50px] bg-gray-800 border-2 border-gray-700 rounded-lg p-4 text-white focus:outline-none focus:border-blue-500 transition-colors duration-300'
            placeholder={`Enter your ${userTypeLogin === 'teacher' ? 'Teacher ID' : 'Roll ID'}...`}
            value={rollId}
            onChange={(e) => setRollId(e.target.value)}
          />
        </div>

        <div className='flex flex-col mb-5'>
          <label className='text-white text-lg mb-2'>Password</label>
          <input
            type='password'
            className='w-full h-[50px] bg-gray-800 border-2 border-gray-700 rounded-lg p-4 text-white focus:outline-none focus:border-blue-500 transition-colors duration-300'
            placeholder='Enter your password...'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          className='w-full h-[50px] rounded-lg font-bold text-lg transition-all duration-300 mt-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg hover:from-blue-600 hover:to-indigo-700 hover:shadow-xl transform hover:-translate-y-0.5'
          onClick={handleLogin}
        >
          Login
        </button>
      </div>
    </div>
  );
};
