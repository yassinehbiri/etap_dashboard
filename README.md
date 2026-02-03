# ETAP Petroleum Operations Monitoring Dashboard

A modern, professional MERN stack web application for monitoring petroleum operations at ETAP (Entreprise Tunisienne d'Activités Pétrolières). This dashboard provides real-time visualization of oil production levels, well performance KPIs, and maintenance alerts.

## Features

- 🔐 **Authentication**: JWT-based authentication with role-based access (Admin/Viewer)
- 📊 **Real-time Monitoring**: Live updates of production data, pressures, and well statuses
- 📈 **Interactive Charts**: Production trends, pressure monitoring, and KPI visualization
- 🗺️ **Interactive Map**: Geographic visualization of well locations across Tunisia
- 🚨 **Alert System**: Automated alerts for low flow rates, pressure anomalies, and maintenance needs
- 📱 **Responsive Design**: Modern UI with dark/light mode toggle, optimized for desktop and tablet
- 📄 **Export Functionality**: Export well data as CSV or PDF reports
- ⚡ **Real-time Updates**: WebSocket support for live data updates


## Tech Stack

### Backend
- **Node.js** & **Express.js** - RESTful API server
- **MongoDB** & **Mongoose** - Database and ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Socket.io** - Real-time communication

### Frontend
- **React.js** - UI framework
- **Material-UI (MUI)** - Component library
- **Recharts** - Data visualization
- **Leaflet** & **React-Leaflet** - Interactive maps
- **Framer Motion** - Animations
- **Axios** - HTTP client
- **React Router** - Navigation
- **React Toastify** - Notifications

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd ETAP
```

### 2. Install dependencies

From the root directory, run:

```bash
npm run install-all
```

This will install dependencies for:
- Root project (concurrently)
- Backend server
- Frontend React app

Alternatively, install manually:

```bash
# Root
npm install

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Environment Configuration

#### Backend (.env)

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/etap_dashboard
# OR for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/etap_dashboard

JWT_SECRET=your_super_secret_jwt_key_change_in_production
CLIENT_URL=http://localhost:3000
```

#### Frontend (.env)

Create a `.env` file in the `frontend` directory (optional):

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Seed Database

Populate the database with mock data:

```bash
npm run seed
```

Or manually:

```bash
cd backend
node scripts/seedData.js
```

This creates:
- Default users:
  - **Admin**: `admin@etap.tn` / `admin123`
  - **Viewer**: `viewer@etap.tn` / `viewer123`
- Mock operations data for 8 wells over the last 60 days

## Running the Application

### Development Mode

From the root directory, run both backend and frontend concurrently:

```bash
npm run dev
```

This starts:
- Backend server on `http://localhost:5000`
- Frontend React app on `http://localhost:3000`

### Manual Start

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend (in a new terminal):**
```bash
cd frontend
npm start
```

## Project Structure

```
ETAP/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── dataController.js     # Data operations
│   │   └── alertController.js    # Alert generation
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication middleware

│   ├── models/
│   │   ├── User.js              # User schema
│   │   └── OperationsData.js    # Operations data schema
│   ├── routes/
│   │   ├── auth.js              # Auth routes
│   │   ├── data.js              # Data routes
│   │   └── alerts.js            # Alert routes
│   ├── scripts/
│   │   └── seedData.js          # Database seeding script
│   ├── server.js                # Express server
│   ├── package.json
│   └── .env                      # Environment variables
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChartCard.js     # Reusable chart container
│   │   │   ├── KPICard.js       # KPI display card
│   │   │   └── PrivateRoute.js  # Protected route wrapper
│   │   ├── context/
│   │   │   ├── AuthContext.js   # Authentication context
│   │   │   └── ThemeContext.js  # Theme context (dark/light)
│   │   ├── pages/
│   │   │   ├── Login.js         # Login page
│   │   │   ├── Dashboard.js     # Main dashboard layout
│   │   │   ├── Overview.js      # Overview/KPI page
│   │   │   ├── Wells.js         # Wells management page
│   │   │   ├── Alerts.js        # Alerts page
│   │   │   ├── MapPage.js       # Interactive map page

│   │   ├── services/
│   │   │   └── api.js           # API service layer
│   │   ├── App.js               # Main app component
│   │   ├── index.js             # Entry point
│   │   └── index.css            # Global styles
│   ├── package.json
│   └── .env                      # Frontend environment variables
│
├── package.json                  # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Data
- `GET /api/data/wells` - Get all wells with latest data
- `GET /api/data/well/:id` - Get well details and history
- `GET /api/data/trends` - Get production trends
- `GET /api/data/kpis` - Get KPI summary
- `POST /api/data/update` - Update well data (admin only)



### Alerts
- `GET /api/alerts` - Get all active alerts

## Usage

### Login
1. Navigate to `http://localhost:3000`
2. Use default credentials:
   - **Admin**: `admin@etap.tn` / `admin123`
   - **Viewer**: `viewer@etap.tn` / `viewer123`

### Dashboard Sections

#### Overview
- View key performance indicators (KPIs)
- Production trends over time
- Pressure monitoring charts

#### Wells
- Interactive table of all wells
- Sortable columns (Flow Rate, Pressure, Reserves, Status)
- View detailed well information
- Export data as CSV or PDF

#### Alerts
- Real-time alert notifications
- Categorized by severity (High, Medium, Info)
- Filter by alert type

#### Map
- Interactive map of Tunisia
- Well locations with status indicators
- Click markers for detailed information



## Features in Detail

### Real-time Updates
- Data refreshes every 30 seconds automatically
- WebSocket support for instant updates (Socket.io)

### Alert System
Alerts are generated based on configurable thresholds:
- **Low Flow Rate**: < 500 bbl/day
- **Low Pressure**: < 1000 PSI
- **High Pressure**: > 5000 PSI
- **Low Reserves**: < 10,000 bbl
- **Maintenance**: Wells under maintenance

### Export Functionality
- **CSV Export**: Download well data as CSV
- **PDF Export**: Generate formatted PDF reports

### Theme Support
- Dark mode (default)
- Light mode toggle
- Persistent theme preference

## Development

### Code Quality
- ESLint configuration included
- Prettier formatting (recommended)

### Testing
Basic Jest setup available. Run tests with:
```bash
cd frontend
npm test
```

## Deployment

### Backend
Recommended platforms:
- **Heroku**
- **Render**
- **Railway**
- **DigitalOcean App Platform**

Set environment variables:
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- `PORT`

### Frontend
Recommended platforms:
- **Vercel**
- **Netlify**
- **GitHub Pages**

Set environment variables:
- `REACT_APP_API_URL` (your backend URL)

### Database
- **MongoDB Atlas** (recommended for production)

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally, or
- Verify MongoDB Atlas connection string
- Check firewall settings

### Port Already in Use
- Change `PORT` in backend `.env`
- Update `REACT_APP_API_URL` in frontend `.env`

### CORS Errors
- Verify `CLIENT_URL` in backend `.env` matches frontend URL

## Future Enhancements

- [ ] User management interface
- [ ] Advanced filtering and search
- [ ] Custom alert thresholds configuration
- [ ] Email notifications
- [ ] Historical data analysis
- [ ] Predictive analytics
- [ ] Mobile app support

## License

This project is created for educational purposes as part of a one-month internship project.

## Author

ETAP Petroleum Operations Monitoring Dashboard - Internship Project

---

**Note**: This is an MVP (Minimum Viable Product) with mock data. For production use, integrate with real data sources and implement additional security measures.

