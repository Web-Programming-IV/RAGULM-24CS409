const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true
    },
    patientName: {
      type: String,
      required: true
    },
    patientCode: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      enum: [
        'High Heart Rate',
        'Low SpO2',
        'High Temperature',
        'Abnormal Blood Pressure'
      ],
      required: true
    },
    severity: {
      type: String,
      enum: ['Warning', 'Critical'],
      required: true
    },
    metricValue: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    acknowledged: {
      type: Boolean,
      default: false
    },
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    acknowledgedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// EXP 9 Compound index for sorting unacknowledged critical alerts first
alertSchema.index({ acknowledged: 1, severity: 1, createdAt: -1 });
alertSchema.index({ patient: 1, createdAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);
