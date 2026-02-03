const OperationsData = require('../models/OperationsData');

// Thresholds for alerts
const THRESHOLDS = {
  LOW_FLOW_RATE: 500,
  LOW_PRESSURE: 1000,
  HIGH_PRESSURE: 5000,
  LOW_RESERVES: 10000
};

exports.getAlerts = async (req, res) => {
  try {
    // Get latest data for each well
    const wells = await OperationsData.aggregate([
      {
        $sort: { date: -1 }
      },
      {
        $group: {
          _id: '$wellId',
          wellName: { $first: '$wellName' },
          flowRate: { $first: '$flowRate' },
          pressure: { $first: '$pressure' },
          reserves: { $first: '$reserves' },
          status: { $first: '$status' },
          date: { $first: '$date' },
          location: { $first: '$location' }
        }
      }
    ]);

    const alerts = [];

    wells.forEach(well => {
      const wellId = well._id;
      const wellName = well.wellName;

      // Check for low flow rate
      if (well.flowRate < THRESHOLDS.LOW_FLOW_RATE) {
        alerts.push({
          id: `${wellId}-low-flow`,
          wellId,
          wellName,
          type: 'low_flow_rate',
          severity: 'high',
          message: `Low flow rate detected on ${wellName}: ${well.flowRate.toFixed(2)} barrels/day`,
          value: well.flowRate,
          threshold: THRESHOLDS.LOW_FLOW_RATE,
          date: well.date,
          location: well.location
        });
      }

      // Check for low pressure
      if (well.pressure < THRESHOLDS.LOW_PRESSURE) {
        alerts.push({
          id: `${wellId}-low-pressure`,
          wellId,
          wellName,
          type: 'low_pressure',
          severity: 'high',
          message: `Low pressure detected on ${wellName}: ${well.pressure.toFixed(2)} PSI`,
          value: well.pressure,
          threshold: THRESHOLDS.LOW_PRESSURE,
          date: well.date,
          location: well.location
        });
      }

      // Check for high pressure
      if (well.pressure > THRESHOLDS.HIGH_PRESSURE) {
        alerts.push({
          id: `${wellId}-high-pressure`,
          wellId,
          wellName,
          type: 'high_pressure',
          severity: 'medium',
          message: `High pressure detected on ${wellName}: ${well.pressure.toFixed(2)} PSI`,
          value: well.pressure,
          threshold: THRESHOLDS.HIGH_PRESSURE,
          date: well.date,
          location: well.location
        });
      }

      // Check for low reserves
      if (well.reserves < THRESHOLDS.LOW_RESERVES) {
        alerts.push({
          id: `${wellId}-low-reserves`,
          wellId,
          wellName,
          type: 'low_reserves',
          severity: 'medium',
          message: `Low reserves on ${wellName}: ${well.reserves.toFixed(2)} barrels`,
          value: well.reserves,
          threshold: THRESHOLDS.LOW_RESERVES,
          date: well.date,
          location: well.location
        });
      }

      // Check for maintenance status
      if (well.status === 'maintenance') {
        alerts.push({
          id: `${wellId}-maintenance`,
          wellId,
          wellName,
          type: 'maintenance',
          severity: 'info',
          message: `${wellName} is under maintenance`,
          value: null,
          threshold: null,
          date: well.date,
          location: well.location
        });
      }
    });

    // Sort by severity and date
    const severityOrder = { high: 3, medium: 2, info: 1 };
    alerts.sort((a, b) => {
      const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
      if (severityDiff !== 0) return severityDiff;
      return new Date(b.date) - new Date(a.date);
    });

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

