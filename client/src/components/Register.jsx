import React, { useState } from 'react';
import axios from 'axios';
import { Bugfender } from '@bugfender/sdk'; // Assuming Bugfender is initialized elsewhere
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const Register = () => {
  const [userType, setUserType] = useState('student'); // New state for user type
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [teacherId, setTeacherId] = useState(''); // New state for teacher ID
  const [image1, setImage1] = useState(null);
  const [image2, setImage2] = useState(null);
  const [isLoading, setIsLoading] = useState(false); // New loading state

  const handleImage1Change = (e) => {
    setImage1(e.target.files[0]);
  };

  const handleImage2Change = (e) => {
    setImage2(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    if (!name || !password) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (userType === 'teacher' && !teacherId) {
      toast.error('Please enter a Teacher ID.');
      return;
    }

    if (userType === 'student' && (!image1 || !image2)) {
      toast.error('Please upload both images for student registration.');
      return;
    }

    setIsLoading(true); // Set loading to true when submission starts

    try {
      if (userType === 'teacher') {
        // Register as teacher
        const response = await axios.post('http://localhost:8000/addTeacher', {
          name,
          password,
          teacherId
        });

        toast.success('Teacher registered successfully.');
        console.log(response.data);
        Bugfender.log(response.data);

        // Clear form fields on successful registration
        setName('');
        setPassword('');
        setTeacherId('');
      } else {
        // Register as student
        const formDataImage1 = new FormData();
        formDataImage1.append('name', name);
        formDataImage1.append('image', image1);
        formDataImage1.append('imageName', '1');

        const formDataImage2 = new FormData();
        formDataImage2.append('name', name);
        formDataImage2.append('image', image2);
        formDataImage2.append('imageName', '2');

        // Use a more descriptive variable name
        const uploadPromises = [
          axios.post('http://localhost:8000/uploadImage', formDataImage1, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          }),
          axios.post('http://localhost:8000/uploadImage', formDataImage2, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          })
        ];

        // Execute image uploads concurrently
        await Promise.all(uploadPromises); // We don't need the response data from upload yet

        // Then register the student
        const response = await axios.post('http://localhost:8000/addStudent', {
          name,
          password
        });

        toast.success(`Student registered successfully. Roll ID: ${response.data.rollId}`);
        console.log(response.data);
        Bugfender.log(response.data);

        // Clear form fields on successful registration
        setName('');
        setPassword('');
        setImage1(null);
        setImage2(null);
      }
    } catch (error) {
      console.error('Registration Error:', error);
      Bugfender.log('Registration Error:', error);

      let errorMessage = 'An unexpected error occurred during registration.';
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        if (error.response.status === 401 && error.response.data.error.includes('Signature')) {
            errorMessage = 'Cloudinary authentication failed on the server. Please contact support.';
            // This is the error you're currently seeing on the server.
            // This client-side message helps translate it for the user.
        } else if (error.response.data && error.response.data.error) {
            errorMessage = error.response.data.error; // Use server-provided error message
        } else {
            errorMessage = `Server Error: ${error.response.status} - ${error.response.statusText}`;
        }
      } else if (error.request) {
        // The request was made but no response was received
        errorMessage = 'Network Error: Could not connect to the server.';
      } else {
        // Something else happened in setting up the request that triggered an Error
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false); // Always set loading to false after completion or error
    }
  };

  return (
    <>
      <div className='flex justify-center mt-12 mb-8'>
        <div className='flex flex-col w-full max-w-md bg-gradient-to-br from-gray-900 to-black border-2 border-blue-500 rounded-2xl p-6 shadow-2xl'>
          <h2 className='text-3xl font-bold text-center text-white mb-2'>Create Account</h2>
          <p className='text-gray-400 text-center mb-6'>Join our AI-powered classroom platform</p>
          
          {/* User Type Selection */}
          <div className='flex flex-col mb-6'>
            <label className='text-white text-lg mb-3'>Register As</label>
            <div className='flex space-x-4'>
              <button
                className={`flex-1 py-3 rounded-lg transition-all duration-300 ${
                  userType === 'student'
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
                onClick={() => setUserType('student')}
                disabled={isLoading}
              >
                Student
              </button>
              <button
                className={`flex-1 py-3 rounded-lg transition-all duration-300 ${
                  userType === 'teacher'
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
                onClick={() => setUserType('teacher')}
                disabled={isLoading}
              >
                Teacher
              </button>
            </div>
          </div>

          <div className='flex flex-col mb-5'>
            <label className='text-white text-lg mb-2'>Name</label>
            <input
              className='w-full h-[50px] bg-gray-800 border-2 border-gray-700 rounded-lg p-4 text-white focus:outline-none focus:border-blue-500 transition-colors duration-300'
              placeholder='Enter your name...'
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {userType === 'teacher' && (
            <div className='flex flex-col mb-5'>
              <label className='text-white text-lg mb-2'>Teacher ID</label>
              <input
                className='w-full h-[50px] bg-gray-800 border-2 border-gray-700 rounded-lg p-4 text-white focus:outline-none focus:border-blue-500 transition-colors duration-300'
                placeholder='Enter your Teacher ID...'
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                disabled={isLoading}
              />
            </div>
          )}

          <div className='flex flex-col mb-5'>
            <label className='text-white text-lg mb-2'>Password</label>
            <input
              className='w-full h-[50px] bg-gray-800 border-2 border-gray-700 rounded-lg p-4 text-white focus:outline-none focus:border-blue-500 transition-colors duration-300'
              placeholder='Enter a strong password...'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type='password'
              disabled={isLoading}
            />
          </div>

          {userType === 'student' && (
            <>
              <div className='flex flex-col mb-5'>
                <label className='text-white text-lg mb-2'>Upload Image 1</label>
                <input
                  type='file'
                  accept='image/*'
                  className='w-full bg-gray-800 border-2 border-gray-700 rounded-lg p-4 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-white file:bg-gradient-to-r file:from-blue-500 file:to-indigo-600 hover:file:opacity-90 transition-all duration-300'
                  onChange={handleImage1Change}
                  disabled={isLoading}
                />
              </div>

              <div className='flex flex-col mb-5'>
                <label className='text-white text-lg mb-2'>Upload Image 2</label>
                <input
                  type='file'
                  accept='image/*'
                  className='w-full bg-gray-800 border-2 border-gray-700 rounded-lg p-4 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-white file:bg-gradient-to-r file:from-blue-500 file:to-indigo-600 hover:file:opacity-90 transition-all duration-300'
                  onChange={handleImage2Change}
                  disabled={isLoading}
                />
              </div>
            </>
          )}

          <button
            className={`w-full h-[50px] rounded-lg font-bold text-lg transition-all duration-300 mt-4 ${
              isLoading
                ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg hover:from-blue-600 hover:to-indigo-700 hover:shadow-xl transform hover:-translate-y-0.5'
            }`}
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className='flex items-center justify-center'>
                <svg className='animate-spin -ml-1 mr-3 h-5 w-5 text-white' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'>
                  <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'></circle>
                  <path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'></path>
                </svg>
                Registering...
              </span>
            ) : 'Register'}
          </button>
        </div>
      </div>
      <div className='w-full max-w-md px-4 text-center mx-auto'>
        <div className='bg-gray-800 border border-gray-700 rounded-lg p-4'>
          <p className='text-lg text-blue-300'>
            Please remember your {userType === 'teacher' ? 'Teacher ID' : 'roll number'} that will pop up after you register successfully.
          </p>
        </div>
      </div>
    </>
  );
};