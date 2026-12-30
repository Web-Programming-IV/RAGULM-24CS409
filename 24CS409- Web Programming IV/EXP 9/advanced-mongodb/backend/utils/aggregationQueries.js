/**
 * Reusable MongoDB Aggregation Pipeline builders for CarePulse (EXP 9).
 */

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Group monitored patients by hospital ward and compute vital averages & critical counts.
 */
const buildWardVitalAnalyticsPipeline = () => [
  {
    $group: {
      _id: '$ward',
      patientCount: { $sum: 1 },
      avgHeartRate: { $avg: '$latestVitals.heartRate' },
      avgSpo2: { $avg: '$latestVitals.spo2' },
      minSpo2: { $min: '$latestVitals.spo2' },
      maxHeartRate: { $max: '$latestVitals.heartRate' },
      avgTemperature: { $avg: '$latestVitals.temperature' },
      criticalCount: {
        $sum: { $cond: [{ $eq: ['$monitoringStatus', 'Critical'] }, 1, 0] }
      },
      warningCount: {
        $sum: { $cond: [{ $eq: ['$monitoringStatus', 'Warning'] }, 1, 0] }
      }
    }
  },
  {
    $project: {
      _id: 0,
      ward: '$_id',
      patientCount: 1,
      avgHeartRate: { $round: ['$avgHeartRate', 1] },
      avgSpo2: { $round: ['$avgSpo2', 1] },
      minSpo2: 1,
      maxHeartRate: 1,
      avgTemperature: { $round: ['$avgTemperature', 1] },
      criticalCount: 1,
      warningCount: 1
    }
  },
  { $sort: { criticalCount: -1, patientCount: -1 } }
];

/**
 * Aggregate alert distribution by type, severity, and acknowledgement state.
 */
const buildAlertSeverityBreakdownPipeline = () => [
  {
    $group: {
      _id: {
        type: '$type',
        severity: '$severity',
        acknowledged: '$acknowledged'
      },
      count: { $sum: 1 }
    }
  },
  {
    $project: {
      _id: 0,
      type: '$_id.type',
      severity: '$_id.severity',
      acknowledged: '$_id.acknowledged',
      count: 1
    }
  },
  { $sort: { acknowledged: 1, count: -1 } }
];

/**
 * Server-side search ($regex), filtering, $lookup doctor join, sorting, and $facet pagination.
 */
const buildPatientQueryPipeline = ({
  search = '',
  status = '',
  ward = '',
  sortBy = 'createdAt',
  sortOrder = 'desc',
  page = 1,
  limit = 5,
  assignedDoctorId = null
} = {}) => {
  const match = {};

  if (assignedDoctorId) {
    match.assignedDoctor = assignedDoctorId;
  }

  if (status && ['Normal', 'Warning', 'Critical'].includes(status)) {
    match.monitoringStatus = status;
  }

  if (ward && ward.trim()) {
    match.ward = { $regex: escapeRegex(ward.trim()), $options: 'i' };
  }

  if (search && search.trim()) {
    const rx = { $regex: escapeRegex(search.trim()), $options: 'i' };
    match.$or = [
      { name: rx },
      { patientId: rx },
      { condition: rx },
      { ward: rx }
    ];
  }

  const allowedSortFields = new Set([
    'createdAt',
    'name',
    'age',
    'patientId',
    'monitoringStatus',
    'latestVitals.heartRate',
    'latestVitals.spo2',
    'latestVitals.temperature'
  ]);
  const safeSortField = allowedSortFields.has(sortBy) ? sortBy : 'createdAt';
  const safeDirection = sortOrder === 'asc' ? 1 : -1;

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 5));
  const skip = (safePage - 1) * safeLimit;

  return [
    { $match: match },
    {
      $lookup: {
        from: 'doctors',
        localField: 'assignedDoctor',
        foreignField: '_id',
        as: 'doctorDoc'
      }
    },
    {
      $addFields: {
        assignedDoctorInfo: { $arrayElemAt: ['$doctorDoc', 0] }
      }
    },
    { $project: { doctorDoc: 0 } },
    { $sort: { [safeSortField]: safeDirection, _id: 1 } },
    {
      $facet: {
        data: [{ $skip: skip }, { $limit: safeLimit }],
        totalCount: [{ $count: 'count' }]
      }
    }
  ];
};

/**
 * Compute min, max, and average vitals for a single patient over an optional date range.
 */
const buildReadingSummaryPipeline = (patientObjectId, startDate, endDate) => {
  const match = { patient: patientObjectId };
  if (startDate || endDate) {
    match.recordedAt = {};
    if (startDate) match.recordedAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      match.recordedAt.$lte = end;
    }
  }

  return [
    { $match: match },
    {
      $group: {
        _id: '$patient',
        totalReadings: { $sum: 1 },
        avgHeartRate: { $avg: '$heartRate' },
        minHeartRate: { $min: '$heartRate' },
        maxHeartRate: { $max: '$heartRate' },
        avgSpo2: { $avg: '$spo2' },
        minSpo2: { $min: '$spo2' },
        avgTemperature: { $avg: '$temperature' },
        maxTemperature: { $max: '$temperature' },
        avgSystolicBP: { $avg: '$systolicBP' },
        avgDiastolicBP: { $avg: '$diastolicBP' }
      }
    },
    {
      $project: {
        _id: 0,
        totalReadings: 1,
        avgHeartRate: { $round: ['$avgHeartRate', 1] },
        minHeartRate: 1,
        maxHeartRate: 1,
        avgSpo2: { $round: ['$avgSpo2', 1] },
        minSpo2: 1,
        avgTemperature: { $round: ['$avgTemperature', 1] },
        maxTemperature: 1,
        avgSystolicBP: { $round: ['$avgSystolicBP', 0] },
        avgDiastolicBP: { $round: ['$avgDiastolicBP', 0] }
      }
    }
  ];
};

module.exports = {
  escapeRegex,
  buildWardVitalAnalyticsPipeline,
  buildAlertSeverityBreakdownPipeline,
  buildPatientQueryPipeline,
  buildReadingSummaryPipeline
};
