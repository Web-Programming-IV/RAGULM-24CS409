const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    patientId: {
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
    age: {
      type: Number,
      required: true,
      min: 0,
      max: 130
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Other'
    },
    bloodGroup: {
      type: String,
      default: 'O+'
    },
    phone: {
      type: String,
      default: ''
    },
    ward: {
      type: String,
      default: 'General Ward - Bed 01'
    },
    condition: {
      type: String,
      default: 'Routine Vital Monitoring'
    },
    medicalHistory: [
      {
        condition: { type: String, required: true },
        diagnosedYear: { type: String, default: '' },
        notes: { type: String, default: '' }
      }
    ],
    assignedDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      default: null
    },
    monitoringStatus: {
      type: String,
      enum: ['Normal', 'Warning', 'Critical'],
      default: 'Normal'
    },
    isActivelyMonitored: {
      type: Boolean,
      default: true
    },
    latestVitals: {
      heartRate: { type: Number, default: 76 },
      spo2: { type: Number, default: 98 },
      temperature: { type: Number, default: 36.7 },
      systolicBP: { type: Number, default: 118 },
      diastolicBP: { type: Number, default: 78 },
      recordedAt: { type: Date, default: Date.now }
    }
  },
  { timestamps: true }
);

// EXP 9 Indexes for fast filtering, ward aggregation, and sorting
patientSchema.index({ monitoringStatus: 1, ward: 1 });
patientSchema.index({ assignedDoctor: 1, createdAt: -1 });
patientSchema.index({ name: 'text', condition: 'text', ward: 'text' });

module.exports = mongoose.model('Patient', patientSchema);
