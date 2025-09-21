// Simple test script to verify login functionality
const axios = require('axios');

// Test data
const studentData = {
  rollId: 'AttendX_1',
  password: 'testpassword',
  userType: 'student'
};

const teacherData = {
  rollId: 'TEACHER001',
  password: 'testpassword',
  userType: 'teacher'
};

// Test student login
async function testStudentLogin() {
  try {
    const response = await axios.post('http://localhost:8000/login', studentData);
    console.log('Student login successful:', response.data);
  } catch (error) {
    console.error('Student login failed:', error.response?.data || error.message);
  }
}

// Test teacher login
async function testTeacherLogin() {
  try {
    const response = await axios.post('http://localhost:8000/login', teacherData);
    console.log('Teacher login successful:', response.data);
  } catch (error) {
    console.error('Teacher login failed:', error.response?.data || error.message);
  }
}

// Run tests
console.log('Testing login functionality...');
testStudentLogin();
testTeacherLogin();