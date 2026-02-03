# Login "Invalid Credentials" - Troubleshooting Guide

If you're seeing "Invalid credentials" error when trying to login, follow these steps:

## Quick Fix

The most common issue is **double-hashed passwords** from the seed script. Fix it:

```bash
# 1. Re-seed the database (this will fix the password hashing)
npm run seed

# 2. Verify users were created correctly
npm run verify-users

# 3. Make sure backend server is running
npm run dev
```

## Step-by-Step Diagnosis

### Step 1: Check if Backend Server is Running

**Look at your terminal** - you should see:
```
✅ MongoDB Connected Successfully
🚀 Server running on http://localhost:5000
```

**If not running:**
```bash
cd backend
npm run dev
```

### Step 2: Verify Users Exist in Database

```bash
npm run verify-users
```

**Expected output:**
```
Found 2 users in database:
Username: admin
Email: admin@etap.tn
Password test (admin123): ✅ MATCH
---
Username: viewer
Email: viewer@etap.tn
Password test (viewer123): ✅ MATCH
```

**If passwords don't match**, re-seed:
```bash
npm run seed
```

### Step 3: Test API Endpoint Directly

Open a new terminal and test the login endpoint:

**Windows PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"admin@etap.tn","password":"admin123"}'
```

**Or use curl:**
```bash
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@etap.tn\",\"password\":\"admin123\"}"
```

**Expected response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "username": "admin",
    "email": "admin@etap.tn",
    "role": "admin"
  }
}
```

### Step 4: Check Browser Console

1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Look for red error messages
4. Go to **Network** tab
5. Try logging in again
6. Click on the `/api/auth/login` request
7. Check:
   - **Status**: Should be 200 (not 401 or 500)
   - **Response**: Should contain token and user data
   - **Request Payload**: Should have email and password

### Step 5: Check Server Logs

When you try to login, the backend terminal should show:
```
Login successful for user: admin@etap.tn (admin)
```

If you see:
```
Login attempt failed: User not found for email: admin@etap.tn
```
→ User doesn't exist, run `npm run seed`

If you see:
```
Login attempt failed: Invalid password for user: admin@etap.tn
```
→ Password is wrong or double-hashed, run `npm run seed`

## Common Issues & Solutions

### Issue 1: Double-Hashed Passwords

**Symptom:** Login fails even with correct credentials

**Cause:** Seed script was hashing passwords, then User model hashed them again

**Fix:**
```bash
npm run seed
```

### Issue 2: Backend Not Running

**Symptom:** Network error in browser, can't connect to API

**Fix:**
```bash
# Start backend
cd backend
npm run dev

# Or start both frontend and backend
npm run dev
```

### Issue 3: Wrong Email Format

**Symptom:** "User not found" error

**Fix:** Make sure email is exactly:
- `admin@etap.tn` (lowercase, no spaces)
- Not `Admin@etap.tn` or `admin@ETAP.tn`

### Issue 4: CORS Error

**Symptom:** Browser console shows CORS policy error

**Fix:** Check `backend/.env`:
```env
CLIENT_URL=http://localhost:3000
```

### Issue 5: Database Not Connected

**Symptom:** Server crashes or shows MongoDB connection error

**Fix:**
1. Make sure MongoDB is running
2. Check `backend/.env` has correct `MONGO_URI`
3. See [DATABASE_SETUP.md](DATABASE_SETUP.md)

## Reset Everything

If nothing works, do a complete reset:

```bash
# 1. Stop all servers (Ctrl+C)

# 2. Clear and re-seed database
npm run seed

# 3. Verify users
npm run verify-users

# 4. Start fresh
npm run dev
```

## Still Not Working?

1. **Check backend terminal** for error messages
2. **Check browser console** (F12) for errors
3. **Check Network tab** to see API request/response
4. **Run diagnostic:**
   ```bash
   npm run test-server
   ```

Share the error messages you see, and I can help further!
