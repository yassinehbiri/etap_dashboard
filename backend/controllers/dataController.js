const OperationsData = require('../models/OperationsData');



exports.getAllWells = async (req, res) => {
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
          location: { $first: '$location' },
          date: { $first: '$date' },
          temperature: { $first: '$temperature' },
          waterCut: { $first: '$waterCut' }
        }
      },
      {
        $project: {
          _id: 0,
          wellId: '$_id',
          wellName: 1,
          flowRate: 1,
          pressure: 1,
          reserves: 1,
          status: 1,
          location: 1,
          date: 1,
          temperature: 1,
          waterCut: 1
        }
      }
    ]);

    res.json(wells);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getWellById = async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const wellData = await OperationsData.find({
      wellId: id,
      date: { $gte: startDate }
    }).sort({ date: -1 });

    if (wellData.length === 0) {
      return res.status(404).json({ message: 'Well not found' });
    }

    const latest = wellData[0];
    const history = wellData.map(d => ({
      date: d.date,
      flowRate: d.flowRate,
      pressure: d.pressure,
      reserves: d.reserves,
      status: d.status
    }));

    res.json({
      wellId: latest.wellId,
      wellName: latest.wellName,
      current: {
        flowRate: latest.flowRate,
        pressure: latest.pressure,
        reserves: latest.reserves,
        status: latest.status,
        temperature: latest.temperature,
        waterCut: latest.waterCut,
        date: latest.date
      },
      location: latest.location,
      history
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProductionTrends = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const data = await OperationsData.aggregate([
      {
        $match: { date: { $gte: startDate } }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            wellId: '$wellId'
          },
          flowRate: { $avg: '$flowRate' },
          pressure: { $avg: '$pressure' }
        }
      },
      {
        $group: {
          _id: '$_id.date',
          totalFlowRate: { $sum: '$flowRate' },
          avgPressure: { $avg: '$pressure' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateWellData = async (req, res) => {
  try {
    const { wellId, flowRate, pressure, reserves, status } = req.body;

    const newData = new OperationsData({
      wellId,
      wellName: req.body.wellName || `Well ${wellId}`,
      flowRate,
      pressure,
      reserves,
      status: status || 'operational',
      location: req.body.location || {
        latitude: 33.8869 + Math.random() * 0.5,
        longitude: 10.1815 + Math.random() * 0.5,
        field: 'Tunisian Field'
      },
      temperature: req.body.temperature || 80 + Math.random() * 20,
      waterCut: req.body.waterCut || Math.random() * 10
    });

    await newData.save();

    // Emit real-time update via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.emit('dataUpdate', { wellId, data: newData });
    }

    res.json(newData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getKPIs = async (req, res) => {
  try {
    const latestData = await OperationsData.aggregate([
      {
        $sort: { date: -1 }
      },
      {
        $group: {
          _id: '$wellId',
          flowRate: { $first: '$flowRate' },
          pressure: { $first: '$pressure' },
          reserves: { $first: '$reserves' }
        }
      }
    ]);

    const totalProduction = latestData.reduce((sum, well) => sum + well.flowRate, 0);
    const avgPressure = latestData.length
      ? latestData.reduce((sum, well) => sum + well.pressure, 0) / latestData.length
      : 0;
    const totalReserves = latestData.reduce((sum, well) => sum + well.reserves, 0);
    const activeWells = latestData.length;

    res.json({
      totalProduction: Math.round(totalProduction * 100) / 100,
      avgPressure: Math.round(avgPressure * 100) / 100,
      totalReserves: Math.round(totalReserves * 100) / 100,
      activeWells
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


