const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const OperationsData = require('../models/OperationsData');

// Well locations in Tunisia (approximate coordinates)
const WELL_LOCATIONS = [
  { latitude: 33.8869, longitude: 10.1815, field: 'El Borma Field' },
  { latitude: 33.7500, longitude: 9.8000, field: 'Ashtart Field' },
  { latitude: 34.0000, longitude: 10.0000, field: 'Miskar Field' },
  { latitude: 33.6000, longitude: 10.2000, field: 'Halk El Menzel Field' },
  { latitude: 33.9000, longitude: 9.9000, field: 'Zarzis Field' },
  { latitude: 34.1000, longitude: 10.1000, field: 'Sidi El Kilani Field' },
  { latitude: 33.8000, longitude: 10.0500, field: 'Tazerka Field' },
  { latitude: 33.9500, longitude: 9.9500, field: 'Didon Field' }
];

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/etap_dashboard', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await OperationsData.deleteMany({});
    console.log('Cleared existing data');

    // Create default users (password will be hashed by User model's pre-save hook)
    const admin = new User({
      username: 'admin',
      email: 'admin@etap.tn',
      password: 'admin123', // Will be hashed automatically
      role: 'admin'
    });

    const viewer = new User({
      username: 'viewer',
      email: 'viewer@etap.tn',
      password: 'viewer123', // Will be hashed automatically
      role: 'viewer'
    });

    await admin.save();
    await viewer.save();
    console.log('Created default users (admin/admin123, viewer/viewer123)');

    // Generate mock operations data for the last 90 days (extended period)
    const wells = [];
    const today = new Date();
    const daysToGenerate = 90; // Extended to 90 days for more data

    // Well performance profiles (different characteristics per well)
    const wellProfiles = [
      { name: 'High Producer', flowMultiplier: 1.5, pressureMultiplier: 1.2, reserveMultiplier: 1.3 },
      { name: 'Standard', flowMultiplier: 1.0, pressureMultiplier: 1.0, reserveMultiplier: 1.0 },
      { name: 'Low Producer', flowMultiplier: 0.6, pressureMultiplier: 0.8, reserveMultiplier: 0.7 },
      { name: 'Declining', flowMultiplier: 0.4, pressureMultiplier: 0.6, reserveMultiplier: 0.5 },
      { name: 'New Well', flowMultiplier: 1.8, pressureMultiplier: 1.5, reserveMultiplier: 2.0 },
      { name: 'Mature', flowMultiplier: 0.7, pressureMultiplier: 0.9, reserveMultiplier: 0.6 },
      { name: 'Stable', flowMultiplier: 1.1, pressureMultiplier: 1.1, reserveMultiplier: 1.1 },
      { name: 'Variable', flowMultiplier: 0.9, pressureMultiplier: 0.95, reserveMultiplier: 0.9 }
    ];

    for (let i = 0; i < WELL_LOCATIONS.length; i++) {
      const location = WELL_LOCATIONS[i];
      const wellId = `WELL-${String(i + 1).padStart(3, '0')}`;
      const wellName = `${location.field} - Well ${i + 1}`;
      const profile = wellProfiles[i] || wellProfiles[1];

      // Base values for each well (with profile multipliers)
      const baseFlowRate = (800 + Math.random() * 1200) * profile.flowMultiplier;
      const basePressure = (2000 + Math.random() * 2000) * profile.pressureMultiplier;
      const baseReserves = (50000 + Math.random() * 100000) * profile.reserveMultiplier;

      wells.push({ wellId, wellName, location, baseFlowRate, basePressure, baseReserves, profile: profile.name });

      // Generate historical data for last 90 days with more realistic patterns
      for (let day = 0; day < daysToGenerate; day++) {
        const date = new Date(today);
        date.setDate(date.getDate() - day);
        
        // More realistic time distribution (multiple readings per day)
        const readingsPerDay = Math.floor(Math.random() * 3) + 1; // 1-3 readings per day
        for (let reading = 0; reading < readingsPerDay; reading++) {
          const readingDate = new Date(date);
          readingDate.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);

          // Add realistic trends and variations
          const ageFactor = 1 - (day * 0.0008); // Gradual decline over time
          const dailyVariation = 0.85 + Math.random() * 0.3; // ±15% daily variation
          const weeklyCycle = 1 + 0.1 * Math.sin((day / 7) * 2 * Math.PI); // Weekly cycle
          const randomEvent = Math.random() < 0.1 ? (0.7 + Math.random() * 0.3) : 1; // 10% chance of anomaly

          const flowRate = Math.max(0, baseFlowRate * ageFactor * dailyVariation * weeklyCycle * randomEvent);
          const pressure = Math.max(0, basePressure * ageFactor * dailyVariation * weeklyCycle * randomEvent);
          const reserves = Math.max(0, baseReserves - (day * 150) - (reading * 50)); // Decreasing reserves

          // More realistic status determination
          let status = 'operational';
          const statusRandom = Math.random();
          
          if (flowRate < 300) {
            status = 'alert';
          } else if (pressure < 800) {
            status = 'alert';
          } else if (flowRate < 500 || pressure < 1000) {
            status = 'alert';
          } else if (statusRandom < 0.08) { // 8% chance of maintenance
            status = 'maintenance';
          } else if (statusRandom < 0.12) { // 4% chance of shutdown
            status = 'shutdown';
          }

          // More realistic temperature and water cut
          const temperature = 75 + Math.random() * 25 + (pressure / 100); // Temperature correlates with pressure
          const waterCut = Math.min(15, Math.max(0, (day / daysToGenerate) * 10 + Math.random() * 5)); // Increasing water cut over time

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

    // Calculate total records
    const totalRecords = await OperationsData.countDocuments();
    const wellsSummary = wells.map(w => `${w.wellId} (${w.profile})`).join(', ');
    
    console.log(`\n✅ Created operations data for ${wells.length} wells over ${daysToGenerate} days`);
    console.log(`📊 Total data records: ${totalRecords.toLocaleString()}`);
    console.log(`\nWell profiles:`);
    wells.forEach(well => {
      console.log(`   ${well.wellId}: ${well.profile} - ${well.wellName}`);
    });
    console.log('\n🎉 Seeding completed successfully!');
    console.log('\n📝 Default login credentials:');
    console.log('   Admin: admin@etap.tn / admin123');
    console.log('   Viewer: viewer@etap.tn / viewer123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();

