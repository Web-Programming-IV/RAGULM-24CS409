const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    doctorId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      default: ''
    },
    specialization: {
      type: String,
      default: 'General Medicine'
    },
    department: {
      type: String,
      default: 'Internal Medicine'
    },
    experienceYears: {
      type: Number,
      default: 1,
      min: 0
    },
    status: {
      type: String,
      enum: ['Available', 'On Duty', 'In Consultation', 'Off Duty'],
      default: 'On Duty'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
