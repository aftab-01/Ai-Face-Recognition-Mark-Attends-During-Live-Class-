import React from 'react';

export const TechStackSection = () => {
  const courses = [
    {
      title: 'Introduction to Web Development',
      description: 'Learn the fundamentals of HTML, CSS, and JavaScript to build your first websites.',
      icon: '&#x1F4BB;', // Laptop icon
      color: 'blue'
    },
    {
      title: 'Advanced Frontend with React & Tailwind CSS',
      description: 'Dive deep into React for dynamic UIs and master Tailwind CSS for rapid styling.',
      icon: '&#x1F4BB;', // Laptop icon
      color: 'green'
    },
    {
      title: 'Backend Development with Node.js & Express',
      description: 'Build robust server-side applications and APIs using Node.js and the Express framework.',
      icon: '&#x1F4BE;', // Floppy disk icon (representing data/backend)
      color: 'purple'
    },
    {
      title: 'Database Management with MongoDB',
      description: 'Understand NoSQL databases and learn to manage data efficiently with MongoDB.',
      icon: '&#x1F4C0;', // Dvd icon (representing data storage)
      color: 'red'
    },
    {
      title: 'AI Face Recognition with Face-api.js',
      description: 'Explore computer vision and implement facial recognition features using Face-api.js.',
      icon: '&#x1F464;', // Bust in silhouette (representing person/face)
      color: 'yellow'
    },
    {
      title: 'Full Stack Project Development',
      description: 'Combine all learned skills to build a complete, real-world full stack application from scratch.',
      icon: '&#x1F3D7;&#xFE0F;', // Building construction icon
      color: 'indigo'
    },
  ];

  return (
    <section className="py-16 mt-8 px-4 sm:px-8 md:px-16 bg-gradient-to-br from-gray-900 to-black text-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-blue-500 rounded-full filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute bottom-1/3 left-1/4 w-72 h-72 bg-indigo-500 rounded-full filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>
      
      {/* Content wrapper with relative positioning */}
      <div className="relative z-10">
      <div className="max-w-6xl mx-auto text-center mb-12">
        <h2 className="text-4xl sm:text-5xl font-extrabold leading-tight">
          Explore Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">Courses</span>
        </h2>
        <p className="mt-4 text-lg sm:text-xl text-gray-300">
          Unlock your potential with our comprehensive and practical training programs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {courses.map((course, index) => (
          <div
            key={index}
            className={`bg-gray-800 backdrop-filter backdrop-blur-lg bg-opacity-80 rounded-xl shadow-lg p-6 sm:p-8 flex flex-col items-center text-center transform hover:scale-105 transition-all duration-300 ease-in-out border border-${course.color}-500 hover:border-${course.color}-400 hover:shadow-xl hover:shadow-${course.color}-500/20`}
          >
            <div className={`text-6xl text-${course.color}-400 mb-4 opacity-75`}>
              {/* Using dangerouslySetInnerHTML for unicode icons, ensure content is safe */}
              <span dangerouslySetInnerHTML={{ __html: course.icon }} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">{course.title}</h3>
            <p className="text-gray-300 text-base leading-relaxed">{course.description}</p>
            <a
              href={`/courses/${course.title.toLowerCase().replace(/\s/g, '-')}`}
              className="mt-6 px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-full shadow-md hover:from-blue-600 hover:to-indigo-700 transform hover:-translate-y-1 transition-all duration-300 text-sm"
            >
              Learn More
            </a>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
};