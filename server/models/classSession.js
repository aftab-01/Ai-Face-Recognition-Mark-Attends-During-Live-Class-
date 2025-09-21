const mongoose = require('mongoose');

const classSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true,
  },
  teacherId: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  startTime: {
    type: Date,
    default: Date.now,
  },
  endTime: {
    type: Date,
    default: null,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  participants: [
    {
      userId: String,
      userName: String,
      userType: String, // 'teacher' or 'student'
      joinTime: {
        type: Date,
        default: Date.now,
      }
    }
  ]
});

const ClassSession = mongoose.model('ClassSession', classSessionSchema);

module.exports = ClassSession;