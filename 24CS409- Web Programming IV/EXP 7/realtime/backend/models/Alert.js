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

module.exports = mongoose.model('Alert', alertSchema);
