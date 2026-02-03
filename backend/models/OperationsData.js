const mongoose = require('mongoose');

const operationsDataSchema = new mongoose.Schema({
  wellId: {
    type: String,
    required: true,
    index: true
  },
  wellName: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  flowRate: {
    type: Number,
    required: true,
    min: 0
  },
  pressure: {
    type: Number,
    required: true,
    min: 0
  },
  reserves: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['operational', 'maintenance', 'alert', 'shutdown'],
    default: 'operational'
  },
  location: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    },
    field: {
      type: String,
      required: true
    }
  },
  temperature: {
    type: Number,
    default: 0
  },
  waterCut: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Index for efficient queries
operationsDataSchema.index({ wellId: 1, date: -1 });

module.exports = mongoose.model('OperationsData', operationsDataSchema);

