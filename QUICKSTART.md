# Quick Start Guide - ETAP Dashboard

## Prerequisites Checklist

- [ ] Node.js installed (v14+)
- [ ] MongoDB installed locally OR MongoDB Atlas account
- [ ] Git (optional, for cloning)

## 5-Minute Setup

### Step 1: Install Dependencies

```bash
npm run install-all
```

### Step 2: Configure Environment

**Backend** - Create `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/etap_dashboard
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:3000
```

**Frontend** - Create `frontend/.env` (optional):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 3: Start MongoDB

**Local MongoDB:**
```bash
# Windows
net start MongoDB

# macOS/Linux
mongod
```

**OR use MongoDB Atlas** (cloud):
- Create account at https://www.mongodb.com/cloud/atlas
- Create cluster and get connection string
- Update `MONGO_URI` in `backend/.env`

### Step 4: Seed Database

```bash
npm run seed
```

This creates:
- Admin user: `admin@etap.tn` / `admin123`
- Viewer user: `viewer@etap.tn` / `viewer123`
- Mock data for 8 wells over 60 days

### Step 5: Start Application

```bash
npm run dev
```

This starts:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000

### Step 6: Login

1. Open http://localhost:3000
2. Login with:
   - Email: `admin@etap.tn`
   - Password: `admin123`

## Troubleshooting

### MongoDB Connection Failed
- **Local**: Ensure MongoDB service is running
- **Atlas**: Check connection string, whitelist IP (0.0.0.0/0 for development)

### Port Already in Use
- Change `PORT` in `backend/.env`
- Update `REACT_APP_API_URL` in `frontend/.env`

### Module Not Found
- Delete `node_modules` folders
- Run `npm run install-all` again

### CORS Errors
- Verify `CLIENT_URL` in `backend/.env` matches frontend URL

## Next Steps

- Explore the Dashboard sections (Overview, Wells, Alerts, Map)
- Review the full [README.md](README.md) for detailed documentation
- Customize alerts thresholds in `backend/controllers/alertController.js`
- Add more mock data by running `npm run seed` again

## Development Tips

- Backend auto-reloads with nodemon
- Frontend hot-reloads automatically
- Check browser console for errors
- Check terminal for backend logs

---

**Need Help?** Check the full [README.md](README.md) for comprehensive documentation.

