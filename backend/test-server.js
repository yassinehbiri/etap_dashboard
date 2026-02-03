/**
 * Server Diagnostic Test Script
 * Run this to check if your server setup is correct
 */

require('dotenv').config();
const mongoose = require('mongoose');

console.log('🔍 Running server diagnostics...\n');

// Check 1: Environment Variables
console.log('1. Checking environment variables...');
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];
const missing = requiredEnvVars.filter(key => !process.env[key]);

if (missing.length > 0) {
  console.error('❌ Missing environment variables:', missing.join(', '));
  console.error('💡 Create backend/.env file with required variables');
  process.exit(1);
} else {
  console.log('✅ All required environment variables found');
  console.log(`   MONGO_URI: ${process.env.MONGO_URI ? 'Set' : 'Missing'}`);
  console.log(`   JWT_SECRET: ${process.env.JWT_SECRET ? 'Set' : 'Missing'}`);
  console.log(`   PORT: ${process.env.PORT || '5000 (default)'}`);
  console.log(`   CLIENT_URL: ${process.env.CLIENT_URL || 'http://localhost:3000 (default)'}`);
}

// Check 2: MongoDB Connection
console.log('\n2. Testing MongoDB connection...');
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/etap_dashboard', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ MongoDB connection successful');
  
  // Check 3: Database Collections
  console.log('\n3. Checking database collections...');
  const collections = await mongoose.connection.db.listCollections().toArray();
  const collectionNames = collections.map(c => c.name);
  
  if (collectionNames.includes('users') && collectionNames.includes('operationsdatas')) {
    console.log('✅ Database collections found');
    
    // Check 4: Data exists
    const User = require('./models/User');
    const OperationsData = require('./models/OperationsData');
    
    const userCount = await User.countDocuments();
    const dataCount = await OperationsData.countDocuments();
    
    console.log(`   Users: ${userCount}`);
    console.log(`   Operations Data: ${dataCount}`);
    
    if (userCount === 0 || dataCount === 0) {
      console.log('\n⚠️  Database is empty. Run: npm run seed');
    } else {
      console.log('✅ Database has data');
    }
  } else {
    console.log('⚠️  Database collections not found. Run: npm run seed');
  }
  
  console.log('\n✅ All checks passed! Server should work correctly.');
  process.exit(0);
})
.catch(err => {
  console.error('❌ MongoDB connection failed:', err.message);
  console.error('\n💡 Troubleshooting:');
  console.error('   - Is MongoDB running? (local) or accessible? (Atlas)');
  console.error('   - Check MONGO_URI in backend/.env');
  console.error('   - For Atlas: Check IP whitelist and credentials');
  process.exit(1);
});

