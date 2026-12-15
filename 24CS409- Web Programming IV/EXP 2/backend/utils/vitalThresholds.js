const Setting = require('../models/Setting');

const DEFAULT_THRESHOLDS = {
  highHeartRateThreshold: 100,
  lowHeartRateThreshold: 55,
  lowSpo2Threshold: 94,
  highTemperatureThreshold: 37.8,
  highSystolicBPThreshold: 140,
  highDiastolicBPThreshold: 90
};

/**
 * Evaluate a vital reading against configured CarePulse thresholds.
 * Returns overall monitoringStatus ('Normal' | 'Warning' | 'Critical')
 * and any abnormal alert definitions to persist.
 */
const evaluateVitalsAgainstThresholds = async (vitals) => {
  const savedSettings = await Setting.findOne({ key: 'global' });
  const t = savedSettings || DEFAULT_THRESHOLDS;

  const alertsToCreate = [];
  let severityRank = 0; // 0 = Normal, 1 = Warning, 2 = Critical

  const hr = Number(vitals.heartRate);
  const spo2 = Number(vitals.spo2);
  const temp = Number(vitals.temperature);
  const sys = Number(vitals.systolicBP);
  const dia = Number(vitals.diastolicBP);

  if (hr > t.highHeartRateThreshold) {
    const isCritical = hr >= t.highHeartRateThreshold + 15;
    severityRank = Math.max(severityRank, isCritical ? 2 : 1);
    alertsToCreate.push({
      type: 'High Heart Rate',
      severity: isCritical ? 'Critical' : 'Warning',
      metricValue: `${hr} BPM`,
      message: `Heart rate (${hr} BPM) exceeded configured threshold (${t.highHeartRateThreshold} BPM).`
    });
  } else if (hr < t.lowHeartRateThreshold) {
    severityRank = Math.max(severityRank, 1);
    alertsToCreate.push({
      type: 'High Heart Rate',
      severity: 'Warning',
      metricValue: `${hr} BPM`,
      message: `Heart rate (${hr} BPM) dropped below configured minimum (${t.lowHeartRateThreshold} BPM).`
    });
  }

  if (spo2 < t.lowSpo2Threshold) {
    const isCritical = spo2 <= t.lowSpo2Threshold - 2;
    severityRank = Math.max(severityRank, isCritical ? 2 : 1);
    alertsToCreate.push({
      type: 'Low SpO2',
      severity: isCritical ? 'Critical' : 'Warning',
      metricValue: `${spo2} %`,
      message: `Blood oxygen saturation (${spo2}%) fell below configured threshold (${t.lowSpo2Threshold}%).`
    });
  }

  if (temp > t.highTemperatureThreshold) {
    const isCritical = temp >= t.highTemperatureThreshold + 1.0;
    severityRank = Math.max(severityRank, isCritical ? 2 : 1);
    alertsToCreate.push({
      type: 'High Temperature',
      severity: isCritical ? 'Critical' : 'Warning',
      metricValue: `${temp} °C`,
      message: `Body temperature (${temp} °C) exceeded configured threshold (${t.highTemperatureThreshold} °C).`
    });
  }

  if (sys > t.highSystolicBPThreshold || dia > t.highDiastolicBPThreshold) {
    const isCritical = sys >= t.highSystolicBPThreshold + 20 || dia >= t.highDiastolicBPThreshold + 10;
    severityRank = Math.max(severityRank, isCritical ? 2 : 1);
    alertsToCreate.push({
      type: 'Abnormal Blood Pressure',
      severity: isCritical ? 'Critical' : 'Warning',
      metricValue: `${sys}/${dia} mmHg`,
      message: `Blood pressure (${sys}/${dia} mmHg) exceeded threshold (${t.highSystolicBPThreshold}/${t.highDiastolicBPThreshold} mmHg).`
    });
  }

  const status = severityRank === 2 ? 'Critical' : severityRank === 1 ? 'Warning' : 'Normal';
  return { status, alertsToCreate };
};

module.exports = { evaluateVitalsAgainstThresholds, DEFAULT_THRESHOLDS };
