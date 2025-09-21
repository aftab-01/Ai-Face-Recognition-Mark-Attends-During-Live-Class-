// Simple test script to verify all API functionality
const axios = require('axios');

// Test data
const studentData = {
  name: 'Test Student',
  password: 'testpassword'
};

const teacherData = {
  name: 'Test Teacher',
  password: 'testpassword',
  teacherId: 'TEACHER001'
};

// Test adding a student
async function testAddStudent() {
  try {
    const response = await axios.post('http://localhost:8000/addStudent', studentData);
    console.log('Student added successfully:', response.data);
    return response.data.rollId;
  } catch (error) {
    console.error('Failed to add student:', error.response?.data || error.message);
  }
}

// Test adding a teacher
async function testAddTeacher() {
  try {
    const response = await axios.post('http://localhost:8000/addTeacher', teacherData);
    console.log('Teacher added successfully:', response.data);
  } catch (error) {
    console.error('Failed to add teacher:', error.response?.data || error.message);
  }
}

// Test student login
async function testStudentLogin(rollId) {
  try {
    const loginData = {
      rollId: rollId,
      password: 'testpassword',
      userType: 'student'
    };
    
    const response = await axios.post('http://localhost:8000/login', loginData);
    console.log('Student login successful:', response.data);
  } catch (error) {
    console.error('Student login failed:', error.response?.data || error.message);
  }
}

// Test teacher login
async function testTeacherLogin() {
  try {
    const loginData = {
      rollId: 'TEACHER001',
      password: 'testpassword',
      userType: 'teacher'
    };
    
    const response = await axios.post('http://localhost:8000/login', loginData);
    console.log('Teacher login successful:', response.data);
  } catch (error) {
    console.error('Teacher login failed:', error.response?.data || error.message);
  }
}

// Test getting all students attendance data
async function testGetAllStudentsAttendance() {
  try {
    const response = await axios.get('http://localhost:8000/getAllStudentsAttendance');
    console.log('Successfully fetched students attendance data:');
    console.log('Number of students:', response.data.students.length);
  } catch (error) {
    console.error('Failed to fetch students attendance data:', error.response?.data || error.message);
  }
}

// Run all tests
async function runAllTests() {
  console.log('Testing API functionality...\n');
  
  // Test adding users
  console.log('1. Testing user registration...');
  const rollId = await testAddStudent();
  await testAddTeacher();
  
  console.log('\n2. Testing user login...');
  if (rollId) {
    await testStudentLogin(rollId);
  }
  await testTeacherLogin();
  
  console.log('\n3. Testing teacher dashboard functionality...');
  await testGetAllStudentsAttendance();
  
  console.log('\nAll tests completed!');
}

runAllTests();