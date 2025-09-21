# AttendX - Face Recognition Attendance System

## Two-Way Login System

This system now supports two types of users:
1. **Students** - Can mark their attendance using face recognition
2. **Teachers** - Can view all students' attendance records

### Student Registration and Login

1. Students register through the registration page, providing:
   - Name
   - Password
   - Two images for face recognition

2. After registration, students receive a Roll ID which they use to log in.

3. Once logged in, students can:
   - Access the "Mark Attendance" page to mark their attendance via face recognition
   - View their own attendance records

### Teacher Registration and Login

1. Teachers register through the registration page, providing:
   - Name
   - Password
   - Teacher ID (assigned by the institution)

2. After registration, teachers can log in using their Teacher ID and password.

3. Once logged in, teachers can:
   - Access the Teacher Dashboard to view all students' attendance records
   - See attendance data organized by student with date and status (Present/Absent)

### Navigation

The navigation menu dynamically changes based on the user type:
- **Students** see options for marking attendance and viewing their own records
- **Teachers** see options for accessing the dashboard with all students' attendance data

### API Endpoints

#### Authentication
- `POST /login` - Login for both students and teachers
- `POST /addStudent` - Register a new student
- `POST /addTeacher` - Register a new teacher

#### Attendance
- `POST /markAttendance` - Mark student attendance
- `GET /getAttendance/:rollId` - Get attendance records for a specific student
- `GET /getAllStudentsAttendance` - Get attendance records for all students (teacher dashboard)

#### Face Recognition
- `POST /uploadImage` - Upload student images for face recognition
- `GET /getCloudinaryImages/:label/:count` - Retrieve images for face recognition
- `GET /getAllStudentNames` - Get all student names for face recognition

## Setup Instructions

1. Make sure the server is running on `http://localhost:8000`
2. Access the client application through your browser
3. Register as either a student or teacher
4. Log in with your credentials
5. Access the appropriate dashboard based on your user type
