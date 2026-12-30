const test = require('node:test');
const assert = require('node:assert/strict');
const { getIO, emitVitalsUpdate, emitNewAlerts } = require('../socket/telemetrySocket');

test('telemetrySocket helpers handle uninitialized IO gracefully without throwing', () => {
  assert.equal(getIO(), null);
  assert.doesNotThrow(() => {
    emitVitalsUpdate({ patientId: 'PT-1001', heartRate: 80 });
    emitNewAlerts([{ type: 'High Heart Rate', severity: 'Warning' }]);
  });
});
