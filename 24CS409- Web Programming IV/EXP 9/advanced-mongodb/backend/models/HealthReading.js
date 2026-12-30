const mongoose = require('mongoose');

const healthReadingSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true
    },
    heartRate: {
      type: Number,
      required: true,
      min: 20,
      max: 250
    },
    spo2: {
      type: Number,
      required: true,
      min: 50,
      max: 100
    },
    temperature: {
      type: Number,
      required: true,
      min: 30,
      max: 45
    },
    systolicBP: {
      type: Number,
      required: true,
      min: 50,
      max: 260
    },
    diastolicBP: {
      type: Number,
      required: true,
      min: 30,
      max: 160
    },
    status: {
      type: String,
      enum: ['Normal', 'Warning', 'Critical'],
      default: 'Normal'
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    recordedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// EXP 9 Compound index for fast per-patient time-series & date-range aggregations
healthReadingSchema.index({ patient: 1, recordedAt: -1 });

module.exports = mongoose.model('HealthReading', healthReadingSchema);
