# Database Connection Guide - ETAP Dashboard

This guide explains how to connect MongoDB to the ETAP Petroleum Dashboard application.

## Option 1: Local MongoDB (Recommended for Development)

### Step 1: Install MongoDB

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" installation
4. Install MongoDB as a Windows Service (recommended)

**macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org
```

### Step 2: Start MongoDB Service

**Windows:**
```bash
# Start MongoDB service
net start MongoDB

# Or manually start
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath="C:\data\db"
```

**macOS:**
```bash
# Start MongoDB service
brew services start mongodb-community

# Or run manually
mongod --config /usr/local/etc/mongod.conf
```

**Linux:**
```bash
# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod  # Enable auto-start on boot
```

### Step 3: Verify MongoDB is Running

Open a new terminal and run:
```bash
mongosh
```

If you see the MongoDB shell prompt, you're connected!

### Step 4: Configure Backend

Create `backend/.env` file:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/etap_dashboard
JWT_SECRET=your_super_secret_jwt_key_change_in_production
CLIENT_URL=http://localhost:3000
```

### Step 5: Test Connection

Run the seed script to test the connection:
```bash
npm run seed
```

If successful, you'll see:
```
Connected to MongoDB
Cleared existing data
Created default users...
Created operations data for 8 wells over 60 days
Seeding completed successfully!
```

---

## Option 2: MongoDB Atlas (Cloud - Recommended for Production)

### Step 1: Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Try Free" and sign up
3. Verify your email

### Step 2: Create a Cluster

1. After logging in, click "Build a Database"
2. Choose **FREE** tier (M0 Sandbox)
3. Select a cloud provider and region (choose closest to you)
4. Click "Create Cluster"
5. Wait 3-5 minutes for cluster to be created

### Step 3: Create Database User

1. Click "Database Access" in the left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Enter username (e.g., `etap_admin`)
5. Enter a strong password (save it!)
6. Set privileges to "Atlas admin" or "Read and write to any database"
7. Click "Add User"

### Step 4: Whitelist IP Address

1. Click "Network Access" in the left sidebar
2. Click "Add IP Address"
3. For development, click "Allow Access from Anywhere" (adds 0.0.0.0/0)
   - **Note**: For production, add only specific IPs
4. Click "Confirm"

### Step 5: Get Connection String

1. Click "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Select "Node.js" and version "5.5 or later"
5. Copy the connection string (looks like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 6: Configure Backend

Create `backend/.env` file:
```env
PORT=5000
MONGO_URI=mongodb+srv://etap_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/etap_dashboard?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_in_production
CLIENT_URL=http://localhost:3000
```

**Important**: Replace:
- `etap_admin` with your database username
- `YOUR_PASSWORD` with your database password
- `cluster0.xxxxx.mongodb.net` with your actual cluster URL
- Add database name: `/etap_dashboard` before the `?`

### Step 7: Test Connection

Run the seed script:
```bash
npm run seed
```

---

## Option 3: MongoDB Compass (GUI Tool)

MongoDB Compass is a GUI tool to manage your database visually.

### Installation

1. Download from https://www.mongodb.com/try/download/compass
2. Install and open MongoDB Compass

### Connect to Local MongoDB

1. Open MongoDB Compass
2. Connection string: `mongodb://localhost:27017`
3. Click "Connect"

### Connect to MongoDB Atlas

1. In Atlas, click "Connect" → "Connect using MongoDB Compass"
2. Copy the connection string
3. Paste in MongoDB Compass
4. Replace `<password>` with your password
5. Click "Connect"

---

## Troubleshooting

### Error: "MongoServerError: Authentication failed"

**Solution:**
- Check username and password in connection string
- Verify database user exists in Atlas
- Ensure password doesn't contain special characters that need URL encoding

### Error: "MongoNetworkError: connect ECONNREFUSED"

**Solution:**
- Verify MongoDB service is running
- Check if port 27017 is correct
- For local: Ensure MongoDB is installed and started
- For Atlas: Check IP whitelist settings

### Error: "MongoServerError: IP not whitelisted"

**Solution:**
- Go to Atlas → Network Access
- Add your current IP address
- Or add 0.0.0.0/0 for development (not recommended for production)

### Error: "MongooseServerSelectionError: connect ETIMEDOUT"

**Solution:**
- Check internet connection (for Atlas)
- Verify firewall isn't blocking MongoDB port
- Try different network/VPN

### Connection String Format Issues

**Local MongoDB:**
```
✅ Correct: mongodb://localhost:27017/etap_dashboard
❌ Wrong: mongodb://localhost:27017/ (missing database name)
```

**MongoDB Atlas:**
```
✅ Correct: mongodb+srv://user:pass@cluster.mongodb.net/etap_dashboard?retryWrites=true&w=majority
❌ Wrong: mongodb+srv://user:pass@cluster.mongodb.net/ (missing database name)
```

### Verify Connection in Code

The application will log connection status:
- ✅ Success: `MongoDB Connected`
- ❌ Error: `MongoDB connection error: [error details]`

Check your terminal/console when starting the backend server.

---

## Quick Connection Test

Create a test file `backend/test-connection.js`:

```javascript
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/etap_dashboard', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully!');
  process.exit(0);
})
.catch(err => {
  console.error('❌ MongoDB Connection Failed:', err.message);
  process.exit(1);
});
```

Run it:
```bash
cd backend
node test-connection.js
```

---

## Environment Variables Summary

**For Local MongoDB:**
```env
MONGO_URI=mongodb://localhost:27017/etap_dashboard
```

**For MongoDB Atlas:**
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/etap_dashboard?retryWrites=true&w=majority
```

**Important Notes:**
- Never commit `.env` files to Git
- Use strong passwords for production
- Restrict IP access in Atlas for production
- Use environment variables, not hardcoded credentials

---

## Next Steps

After successful connection:

1. **Seed the database:**
   ```bash
   npm run seed
   ```

2. **Start the application:**
   ```bash
   npm run dev
   ```

3. **Verify data:**
   - Login to the dashboard
   - Check if wells data appears
   - Verify alerts are generated

---

## Need Help?

- MongoDB Documentation: https://docs.mongodb.com/
- MongoDB Atlas Docs: https://docs.atlas.mongodb.com/
- Check application logs in terminal
- Verify `.env` file is in `backend/` directory
- Ensure `.env` file has correct format (no quotes around values)

