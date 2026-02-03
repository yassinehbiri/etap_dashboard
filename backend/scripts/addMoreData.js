/**
 * Add more fake data to existing database
 * This script adds additional data without clearing existing records
 */

const mongoose = require('mongoose');
require('dotenv').config();

const OperationsData = require('../models/OperationsData');

// Additional well locations in Tunisia
const ADDITIONAL_WELL_LOCATIONS = [
  { latitude: 33.8500, longitude: 10.1000, field: 'Bouri Field' },
  { latitude: 33.9200, longitude: 9.8500, field: 'Hasdrubal Field' },
  { latitude: 33.6800, longitude: 10.2500, field: 'Miskar Extension' },
  { latitude: 34.0500, longitude: 10.1500, field: 'Nawara Field' },
  { latitude: 33.7800, longitude: 9.9500, field: 'Oudna Field' }
];

const addMoreData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/etap_dashboard', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB\n');

    // Get existing wells to find the next ID
    const existingWells = await OperationsData.distinct('wellId');
    const nextWellNumber = existingWells.length + 1;
    const daysToAdd = 30; // Add 30 more days of data
    const today = new Date();

    console.log(`📊 Found ${existingWells.length} existing wells`);
    console.log(`➕ Adding ${ADDITIONAL_WELL_LOCATIONS.length} new wells with ${daysToAdd} days of data each\n`);

    for (let i = 0; i < ADDITIONAL_WELL_LOCATIONS.length; i++) {
      const location = ADDITIONAL_WELL_LOCATIONS[i];
      const wellId = `WELL-${String(nextWellNumber + i).padStart(3, '0')}`;
      const wellName = `${location.field} - Well ${nextWellNumber + i}`;

      // Varied base values
      const baseFlowRate = 600 + Math.random() * 1400;
      const basePressure = 1800 + Math.random() * 2200;
      const baseReserves = 40000 + Math.random() * 120000;

      console.log(`   Creating ${wellId}: ${wellName}...`);

      // Generate data for the new period
      for (let day = 0; day < daysToAdd; day++) {
        const date = new Date(today);
        date.setDate(date.getDate() - day);
        
        const readingsPerDay = Math.floor(Math.random() * 2) + 1; // 1-2 readings per day
        
        for (let reading = 0; reading < readingsPerDay; reading++) {
          const readingDate = new Date(date);
          readingDate.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);

          const dailyVariation = 0.85 + Math.random() * 0.3;
          const weeklyCycle = 1 + 0.1 * Math.sin((day / 7) * 2 * Math.PI);
          const randomEvent = Math.random() < 0.1 ? (0.7 + Math.random() * 0.3) : 1;

          const flowRate = Math.max(0, baseFlowRate * dailyVariation * weeklyCycle * randomEvent);
          const pressure = Math.max(0, basePressure * dailyVariation * weeklyCycle * randomEvent);
          const reserves = Math.max(0, baseReserves - (day * 200));

          let status = 'operational';
          if (flowRate < 300 || pressure < 800) {
            status = 'alert';
          } else if (flowRate < 500 || pressure < 1000) {
            status = 'alert';
          } else if (Math.random() < 0.08) {
            status = 'maintenance';
          } else if (Math.random() < 0.12) {
            status = 'shutdown';
          }

          const temperature = 75 + Math.random() * 25 + (pressure / 100);
          const waterCut = Math.min(15, Math.max(0, (day / daysToAdd) * 10 + Math.random() * 5));

          const data = new OperationsData({
            wellId,
            wellName,
            date: readingDate,
            flowRate: Math.round(flowRate * 100) / 100,
            pressure: Math.round(pressure * 100) / 100,
            reserves: Math.round(reserves * 100) / 100,
            status,
            location,
            temperature: Math.round(temperature * 10) / 10,
            waterCut: Math.round(waterCut * 100) / 100
          });

          await data.save();
        }
      }
    }

    const totalRecords = await OperationsData.countDocuments();
    const totalWells = await OperationsData.distinct('wellId');
    
    console.log(`\n✅ Successfully added data for ${ADDITIONAL_WELL_LOCATIONS.length} new wells`);
    console.log(`📊 Total wells in database: ${totalWells.length}`);
    console.log(`📊 Total data records: ${totalRecords.toLocaleString()}`);
    console.log('\n🎉 Additional data generation completed!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding data:', error);
    process.exit(1);
  }
};

addMoreData();
