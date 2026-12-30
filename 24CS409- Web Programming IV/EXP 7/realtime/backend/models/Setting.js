const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true
    },
    hospitalName: {
      type: String,
      default: 'CarePulse Medical Center'
    },
    highHeartRateThreshold: {
      type: Number,
      default: 100
    },
    lowHeartRateThreshold: {
      type: Number,
      default: 55
    },
    lowSpo2Threshold: {
      type: Number,
      default: 94
    },
    highTemperatureThreshold: {
      type: Number,
      default: 37.8
    },
    highSystolicBPThreshold: {
      type: Number,
      default: 140
    },
    highDiastolicBPThreshold: {
      type: Number,
      default: 90
    },
    autoRefreshSeconds: {
      type: Number,
      default: 30
    },
    emailAlertsEnabled: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Setting', settingSchema);
