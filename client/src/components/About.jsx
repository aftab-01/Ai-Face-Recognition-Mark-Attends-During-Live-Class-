import React from 'react';

const About = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8 mt-20">
      <div className="max-w-4xl w-full bg-gray-800 rounded-xl shadow-2xl p-6 sm:p-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-6 text-center">About AI-E.CLASS</h1>
        <div className="space-y-4 text-gray-300">
          <p className="text-lg">
            AI-E.CLASS is an innovative educational platform that leverages cutting-edge facial recognition technology to automate student attendance tracking.
          </p>
          <p className="text-lg">
            Our mission is to enhance the learning experience by providing teachers with efficient tools to manage their classrooms and students with a seamless way to participate in virtual learning environments.
          </p>
          <p className="text-lg">
            With AI-E.CLASS, students can join virtual classes and have their attendance automatically marked through facial recognition, eliminating the need for manual check-ins and reducing administrative overhead for educators.
          </p>
          <p className="text-lg">
            The platform is built with modern web technologies to ensure a responsive and user-friendly interface that works across all devices.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;