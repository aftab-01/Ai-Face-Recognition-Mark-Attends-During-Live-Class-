import React from 'react';

const Contact = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8 mt-20">
      <div className="max-w-4xl w-full bg-gray-800 rounded-xl shadow-2xl p-6 sm:p-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-6 text-center">Contact Us</h1>
        <div className="space-y-6 text-gray-300">
          <p className="text-lg">
            We'd love to hear from you! If you have any questions, feedback, or need support, please don't hesitate to reach out to us.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="bg-gray-700 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-3">General Inquiries</h2>
              <p className="mb-2">For general questions about AI-E.CLASS, please contact us at:</p>
              <p className="font-medium">info@aieclass.com</p>
            </div>
            
            <div className="bg-gray-700 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-3">Technical Support</h2>
              <p className="mb-2">For technical issues or support requests, please contact:</p>
              <p className="font-medium">support@aieclass.com</p>
            </div>
            
            <div className="bg-gray-700 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-3">Sales & Partnerships</h2>
              <p className="mb-2">For sales inquiries or partnership opportunities, please contact:</p>
              <p className="font-medium">sales@aieclass.com</p>
            </div>
            
            <div className="bg-gray-700 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-3">Address</h2>
              <p className="mb-2">AI-E.CLASS Headquarters</p>
              <p>123 Education Street</p>
              <p>Tech City, TC 10001</p>
            </div>
          </div>
          
          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-4">Follow Us</h2>
            <div className="flex space-x-4">
              <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors">Facebook</a>
              <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors">Twitter</a>
              <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors">LinkedIn</a>
              <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors">Instagram</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;