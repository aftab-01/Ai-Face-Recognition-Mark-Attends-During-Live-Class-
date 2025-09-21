// Simple test script to verify teacher dashboard functionality
const axios = require('axios');

// Test getting all students attendance data
async function testGetAllStudentsAttendance() {
  try {
    const response = await axios.get('http://localhost:8000/getAllStudentsAttendance');
    console.log('Successfully fetched students attendance data:');
    console.log('Number of students:', response.data.students.length);
    
    // Show first student's data as example
    if (response.data.students.length > 0) {
      console.log('Sample student data:', response.data.students[0]);
    }
  } catch (error) {
    console.error('Failed to fetch students attendance data:', error.response?.data || error.message);
  }
}

// Run tests
console.log('Testing teacher dashboard functionality...');
testGetAllStudentsAttendance();