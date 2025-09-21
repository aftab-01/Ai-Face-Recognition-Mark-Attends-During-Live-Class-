const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  teacherId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true
  },
  documents: [
    {
      name: {
        type: String,
        required: true
      },
      url: {
        type: String,
        required: true
      },
      description: {
        type: String
      },
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }
  ]
});

const Teacher = mongoose.model('Teacher', teacherSchema);

module.exports = Teacher;