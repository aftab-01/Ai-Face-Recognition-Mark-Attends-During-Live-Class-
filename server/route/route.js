const express = require('express')
const router = express.Router()
router.use(express.json()) // Middleware to parse JSON request bodies
const bcrypt = require('bcrypt')
const Student = require('../models/student') // Assuming this path is correct for your Student model
const Teacher = require('../models/teacher') // Teacher model
const ClassSession = require('../models/classSession') // Class session model
const cloudinary = require('cloudinary').v2; // Cloudinary SDK

// Configure Cloudinary - this happens on module load, but doesn't make network calls
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Test route
router.get("/yo", (req, res) => {
    res.send("Hehe boi")
})

// Route to add a new student
router.post('/addStudent', async (req, res) => {
  try {
    const { name, password } = req.body;

    const existingStudentsCount = await Student.countDocuments(); // MongoDB query
    const rollId = `AttendX_${existingStudentsCount + 1}`;

    const hashedPassword = await bcrypt.hash(password, 10);

    const student = new Student({
      rollId,
      name,
      password: hashedPassword,
    });

    await student.save(); // MongoDB save operation
    res.status(201).json({ message: 'Student added successfully', rollId });
  } catch (error) {
    console.error("Error in /addStudent:", error); // Added context to error log
    res.status(500).json({ error: 'Error adding student' });
  }
});

// Route to add a new teacher
router.post('/addTeacher', async (req, res) => {
  try {
    const { name, password, teacherId } = req.body;

    // Check if teacherId already exists
    const existingTeacher = await Teacher.findOne({ teacherId });
    if (existingTeacher) {
      return res.status(400).json({ error: 'Teacher ID already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = new Teacher({
      teacherId,
      name,
      password: hashedPassword,
    });

    await teacher.save(); // MongoDB save operation
    res.status(201).json({ message: 'Teacher added successfully' });
  } catch (error) {
    console.error("Error in /addTeacher:", error); // Added context to error log
    res.status(500).json({ error: 'Error adding teacher' });
  }
});

// Route to mark student attendance
router.post('/markAttendance', async (req, res) => {
    const { name } = req.body;
    // Formatting date to 'MM/DD/YYYY' for consistent map key
    const currentDate = new Date().toLocaleDateString('en-US'); 
 
    try {
      const student = await Student.findOne({ name }); // MongoDB query
 
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }
 
      if (student.attendance.has(currentDate)) {
        return res.status(400).json({ error: 'Attendance already marked for today' });
      }
 
      const lastAttendanceDate = student.attendance.size > 0
        // Get the latest date string from the map keys, convert to Date object
        ? new Date([...student.attendance.keys()].sort().pop()) 
        : null;
 
      if (lastAttendanceDate) {
        const today = new Date();
        // Calculate difference in days (ignoring time)
        const daysDifference = Math.floor((today.setHours(0,0,0,0) - lastAttendanceDate.setHours(0,0,0,0)) / (1000 * 60 * 60 * 24));
 
        if (daysDifference > 1) { // If there's a gap
          let dateToAdd = new Date(lastAttendanceDate);
          dateToAdd.setDate(dateToAdd.getDate() + 1); // Start from the day after last attendance
 
          // Fill in absent days up to (but not including) today
          while (dateToAdd.setHours(0,0,0,0) < new Date(currentDate).setHours(0,0,0,0)) {
            const dateKey = dateToAdd.toLocaleDateString('en-US');
            student.attendance.set(dateKey, 'A'); // Mark as Absent
            dateToAdd.setDate(dateToAdd.getDate() + 1);
          }
        }
      }
 
      student.attendance.set(currentDate, 'P'); // Mark today as Present
      await student.save(); // MongoDB save operation
 
      res.json({ message: 'Attendance marked successfully' });
    } catch (error) {
      console.error("Error in /markAttendance:", error); // Added context to error log
      res.status(500).json({ error: 'Error marking attendance' });
    }
});
 
// Route to get a student's attendance by rollId
router.get('/getAttendance/:rollId', async (req, res) => {
  const { rollId } = req.params;
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  try {
    const student = await Student.findOne({ rollId }); // MongoDB query
  
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
  
    const attendanceData = [];
    student.attendance.forEach((value, key) => {
      const date = new Date(key);
      const formattedDate = `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
      const formattedStatus = value === 'P' ? 'Present' : 'Absent';
      attendanceData.push({ date: formattedDate, status: formattedStatus });
    });
  
    res.json({ attendance: attendanceData });
  } catch (error) {
    console.error("Error in /getAttendance:", error); // Added context to error log
    res.status(500).json({ error: 'Error fetching attendance' });
  }
});

// Route for user login (both students and teachers)
router.post('/login', async (req, res) => {
  const { rollId, password, userType } = req.body;

  try {
    let user;
    if (userType === 'teacher') {
      user = await Teacher.findOne({ teacherId: rollId }); // MongoDB query for teacher
    } else {
      user = await Student.findOne({ rollId }); // MongoDB query for student
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password); // Compare hashed password

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (userType === 'teacher') {
      res.json({
        message: 'Login successful',
        userName: user.name,
        userId: user.teacherId,
        userType: 'teacher'
      });
    } else {
      res.json({
        message: 'Login successful',
        studentName: user.name,
        studentRollId: user.rollId,
        userType: 'student'
      });
    }
  } catch (error) {
    console.error("Error in /login:", error); // Added context to error log
    res.status(500).json({ error: 'Error logging in' });
  }
});

// Route to upload an image to Cloudinary
router.post('/uploadImage', async (req, res) => {
  try {
    const { name, imageName } = req.body;
    // 'req.files.image' is used by 'express-fileupload' to access the uploaded file
    if (!req.files || !req.files.image) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }
    const file = req.files.image; 

    // Create a folder in Cloudinary with the student's name
    const folderName = `uploads/${name}`;
    
    // Upload the file to Cloudinary
    const uploadResponse = await cloudinary.uploader.upload(file.tempFilePath, {
      folder: folderName,
      public_id: imageName // Use only the desired filename without the folder structure
    });

    res.status(200).json({ imageUrl: uploadResponse.secure_url });
  } catch (error) {
    console.error("Error in /uploadImage:", error); // Added context to error log
    res.status(500).json({ error: 'Error uploading image' });
  }
});

// Route to get images from Cloudinary for a specific label/student
router.get('/getCloudinaryImages/:label/:count', async (req, res) => {
  const { label, count } = req.params;
  const images = [];

  try {
    for (let i = 1; i <= parseInt(count); i++) { // Ensure count is a number
      // Fetch image from Cloudinary using the public ID and folder structure
      // Note: Cloudinary's .url method generates the URL, doesn't make an API call
      const imgUrl = cloudinary.url(`uploads/${label}/${i}`, { format: 'jpg' }); 
      images.push(imgUrl);
    }

    res.json({ images });
  } catch (error) {
    console.error("Error in /getCloudinaryImages:", error); // Added context to error log
    res.status(500).json({ error: 'Error fetching images from Cloudinary' });
  }
});

// Route to get all student names
router.get('/getAllStudentNames', async (req, res) => {
  try {
    const students = await Student.find({}, 'name'); // MongoDB query to find all students, only return 'name' field
    const studentNames = students.map(student => student.name);
    res.json({ studentNames });
  } catch (error) {
    console.error("Error in /getAllStudentNames:", error); // Added context to error log
    res.status(500).json({ error: 'Error fetching student names' });
  }
});

// Route to get all students with their attendance data for teacher dashboard
router.get('/getAllStudentsAttendance', async (req, res) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  try {
    // Find all students and populate their attendance data
    const students = await Student.find({}, 'rollId name attendance'); // MongoDB query to find all students with attendance
    
    // Format attendance data for each student
    const studentsWithAttendance = students.map(student => {
      const attendanceData = [];
      student.attendance.forEach((value, key) => {
        const date = new Date(key);
        const formattedDate = `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
        const formattedStatus = value === 'P' ? 'Present' : 'Absent';
        attendanceData.push({ date: formattedDate, status: formattedStatus });
      });
      
      // Sort attendance data by date (newest first)
      attendanceData.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB - dateA;
      });
      
      return {
        rollId: student.rollId,
        name: student.name,
        attendance: attendanceData
      };
    });
    
    res.json({ students: studentsWithAttendance });
  } catch (error) {
    console.error("Error in /getAllStudentsAttendance:", error); // Added context to error log
    res.status(500).json({ error: 'Error fetching students attendance data' });
  }
});

// Route to generate dummy attendance data for testing
router.post('/generateDummyAttendance', async (req, res) => {
  try {
    // Get all students
    const students = await Student.find({});
    
    // Generate attendance data for the past 30 days
    const today = new Date();
    const attendanceStatus = ['P', 'A', 'P', 'P', 'P']; // 80% chance of present, 20% chance of absent
    
    // Process each student
    for (const student of students) {
      // Clear existing attendance data
      student.attendance.clear();
      
      // Generate attendance for the past 30 days
      for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateKey = date.toLocaleDateString('en-US');
        
        // Randomly assign present or absent (with bias toward present)
        const status = attendanceStatus[Math.floor(Math.random() * attendanceStatus.length)];
        student.attendance.set(dateKey, status);
      }
      
      // Save the updated student record
      await student.save();
    }
    
    res.json({ message: `Generated dummy attendance data for ${students.length} students` });
  } catch (error) {
    console.error("Error in /generateDummyAttendance:", error);
    res.status(500).json({ error: 'Error generating dummy attendance data' });
  }
});

// Route to upload a document for a teacher
router.post('/uploadDocument/:teacherId', async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { name, url, description } = req.body;

    // Find the teacher and add the document to their documents array
    const teacher = await Teacher.findOne({ teacherId });
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Add the document to the teacher's documents array
    teacher.documents.push({
      name,
      url,
      description,
      uploadedAt: new Date()
    });

    // Save the updated teacher document
    await teacher.save();

    res.status(200).json({ message: 'Document uploaded successfully', document: teacher.documents[teacher.documents.length - 1] });
  } catch (error) {
    console.error("Error in /uploadDocument:", error);
    res.status(500).json({ error: 'Error uploading document' });
  }
});

// Route to get all documents for a teacher
router.get('/getDocuments/:teacherId', async (req, res) => {
  try {
    const { teacherId } = req.params;

    // Find the teacher and get their documents
    const teacher = await Teacher.findOne({ teacherId });
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    res.status(200).json({ documents: teacher.documents });
  } catch (error) {
    console.error("Error in /getDocuments:", error);
    res.status(500).json({ error: 'Error fetching documents' });
  }
});

// Route to start a new class session
router.post('/startClassSession', async (req, res) => {
  try {
    const { teacherId, subject } = req.body;

    // Check if there's already an active session for this teacher
    const existingSession = await ClassSession.findOne({ teacherId, isActive: true });
    if (existingSession) {
      return res.status(400).json({ error: 'You already have an active class session' });
    }

    // Create a new class session
    const newSession = new ClassSession({
      sessionId: `session_${Date.now()}`,
      teacherId,
      subject,
      startTime: new Date(),
      isActive: true,
      participants: [{
        userId: teacherId,
        userName: 'Teacher',
        userType: 'teacher'
      }]
    });

    await newSession.save();
    res.status(201).json({ message: 'Class session started successfully', sessionId: newSession.sessionId });
  } catch (error) {
    console.error("Error in /startClassSession:", error);
    res.status(500).json({ error: 'Error starting class session' });
  }
});

// Route to end a class session
router.post('/endClassSession/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Find the active session and end it
    const session = await ClassSession.findOne({ sessionId, isActive: true });
    if (!session) {
      return res.status(404).json({ error: 'Active class session not found' });
    }

    session.isActive = false;
    session.endTime = new Date();
    await session.save();

    res.status(200).json({ message: 'Class session ended successfully' });
  } catch (error) {
    console.error("Error in /endClassSession:", error);
    res.status(500).json({ error: 'Error ending class session' });
  }
});

// Route to get the active class session
router.get('/getActiveClassSession/:teacherId', async (req, res) => {
  try {
    const { teacherId } = req.params;

    // Find the active session for this teacher
    const session = await ClassSession.findOne({ teacherId, isActive: true });
    if (!session) {
      return res.status(404).json({ error: 'No active class session found' });
    }

    res.status(200).json({ session });
  } catch (error) {
    console.error("Error in /getActiveClassSession:", error);
    res.status(500).json({ error: 'Error fetching active class session' });
  }
});

// Route to join a class session
router.post('/joinClassSession/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { userId, userName, userType } = req.body;

    // Find the active session
    const session = await ClassSession.findOne({ sessionId, isActive: true });
    if (!session) {
      return res.status(404).json({ error: 'Active class session not found' });
    }

    // Check if user is already in the session
    const existingParticipant = session.participants.find(p => p.userId === userId);
    if (existingParticipant) {
      return res.status(200).json({ message: 'Already joined', session });
    }

    // Add user to participants
    session.participants.push({
      userId,
      userName,
      userType,
      joinTime: new Date()
    });

    await session.save();
    res.status(200).json({ message: 'Joined class session successfully', session });
  } catch (error) {
    console.error("Error in /joinClassSession:", error);
    res.status(500).json({ error: 'Error joining class session' });
  }
});

module.exports = router