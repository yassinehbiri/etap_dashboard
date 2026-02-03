/**
 * Verify users in database
 * Run this to check if users were created correctly
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');

const verifyUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/etap_dashboard', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB\n');

    const users = await User.find({});
    console.log(`Found ${users.length} users in database:\n`);

    for (const user of users) {
      console.log(`Username: ${user.username}`);
      console.log(`Email: ${user.email}`);
      console.log(`Role: ${user.role}`);
      console.log(`Password hash: ${user.password.substring(0, 20)}...`);
      
      // Test password
      const testPassword = user.email === 'admin@etap.tn' ? 'admin123' : 'viewer123';
      const isMatch = await user.comparePassword(testPassword);
      console.log(`Password test (${testPassword}): ${isMatch ? '✅ MATCH' : '❌ NO MATCH'}`);
      console.log('---');
    }

    // Test login credentials
    console.log('\n🔍 Testing login credentials:');
    const admin = await User.findOne({ email: 'admin@etap.tn' });
    if (admin) {
      const adminMatch = await admin.comparePassword('admin123');
      console.log(`Admin login: ${adminMatch ? '✅ WORKS' : '❌ FAILS'}`);
    } else {
      console.log('❌ Admin user not found');
    }

    const viewer = await User.findOne({ email: 'viewer@etap.tn' });
    if (viewer) {
      const viewerMatch = await viewer.comparePassword('viewer123');
      console.log(`Viewer login: ${viewerMatch ? '✅ WORKS' : '❌ FAILS'}`);
    } else {
      console.log('❌ Viewer user not found');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

verifyUsers();
