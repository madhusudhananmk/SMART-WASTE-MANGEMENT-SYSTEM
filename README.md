# AI-Based Smart Waste Collection Optimization System

## Architecture

```
smart-waste-system/
├── backend/                  # Flask REST API
│   ├── app/
│   │   ├── controllers/      # Route handlers (MVC Controllers)
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── services/         # Business logic (AI, Route Optimization)
│   │   └── utils/            # Helpers, decorators, utilities
│   ├── config.py             # Environment configuration
│   ├── run.py                # Application entry point
│   ├── requirements.txt      # Python dependencies
│   └── .env                  # Environment variables
├── frontend/                 # React.js SPA
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── Auth/
│   │   │   ├── Dashboard/
│   │   │   ├── Layout/
│   │   │   └── Map/
│   │   ├── pages/            # Page-level components
│   │   ├── services/         # API client (Axios)
│   │   ├── context/          # React Context (Auth)
│   │   └── hooks/            # Custom hooks
│   └── package.json
├── database/
│   ├── schema.sql            # Database schema
│   └── seed_data.sql         # Sample data
└── README.md
```

## Features

### Authentication & Authorization
- JWT-based authentication with access & refresh tokens
- Three roles: **Admin**, **Supervisor**, **Driver**
- Role-based access control on all endpoints

### Waste Bin Management
- CRUD operations with zone/type/status filtering
- Real-time fill level tracking via sensor data
- Automatic overflow detection

### Truck Management
- Fleet tracking with fuel and load monitoring
- Location updates and status management

### Driver Management
- Employee profiles with license and shift tracking
- Truck assignment and performance metrics

### Route Optimization
- **Nearest-neighbor heuristic** for initial route planning
- **2-opt local search** for route improvement
- **Exact TSP** for small bin sets (≤6 bins)
- Optimization scoring based on distance, fill levels, and fuel

### AI Prediction
- **Linear regression** on historical sensor data
- Confidence scoring with R² metric
- Overflow risk forecasting (configurable horizon)
- Fallback prediction for bins with insufficient data

### Interactive Map (Leaflet)
- Color-coded bin markers by fill level
- Truck position markers
- Route polylines with dash patterns
- Popup details on click

### Dashboards & Charts
- Overview statistics with key metrics
- Waste collection trend (line chart)
- Zone fill level comparison (bar chart)
- Bin type distribution (doughnut chart)
- Truck utilization and fuel monitoring

### Notifications
- Overflow alerts with priority levels
- Route update notifications
- Maintenance alerts
- Real-time unread count

### Reports
- Daily, weekly, and monthly reports
- Collection summaries by truck
- Exportable data views

## Tech Stack

| Layer     | Technology                    |
|-----------|-------------------------------|
| Frontend  | React 18, React Router 6, Chart.js, Leaflet, Axios |
| Backend   | Flask 3, Flask-JWT-Extended, Flask-SQLAlchemy, Flask-CORS |
| Database  | MySQL 8                       |
| AI/ML     | NumPy, scikit-learn (linear regression) |
| Maps      | Leaflet.js + OpenStreetMap     |

## Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 16+
- MySQL 8.0+

### 1. Database Setup

```sql
-- Login to MySQL
mysql -u root -p

-- Run schema
source database/schema.sql

-- Load sample data
source database/seed_data.sql
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt

# Update .env with your MySQL credentials
# DATABASE_URL=mysql+pymysql://user:password@localhost:3306/smart_waste_db

# Run the server
python run.py
```

Backend runs at `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs at `http://localhost:3000`

### 4. Default Login Credentials

| Role       | Username   | Password   |
|------------|-----------|-----------|
| Admin      | admin     | admin123  |
| Supervisor | supervisor1 | admin123 |
| Driver     | driver1   | admin123  |

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get profile
- `POST /api/auth/register` - Register user (Admin)

### Bins
- `GET /api/bins/` - List bins (paginated, filterable)
- `GET /api/bins/<id>` - Get bin details
- `POST /api/bins/` - Create bin
- `PUT /api/bins/<id>` - Update bin
- `DELETE /api/bins/<id>` - Delete bin
- `GET /api/bins/zones` - List zones
- `GET /api/bins/overflowing` - Overflowing bins
- `POST /api/bins/<id>/sensor-data` - Record sensor reading

### Trucks
- `GET /api/trucks/` - List trucks
- `GET /api/trucks/<id>` - Get truck
- `POST /api/trucks/` - Create truck
- `PUT /api/trucks/<id>` - Update truck
- `DELETE /api/trucks/<id>` - Delete truck

### Drivers
- `GET /api/drivers/` - List drivers
- `GET /api/drivers/<id>` - Get driver
- `POST /api/drivers/` - Create driver
- `PUT /api/drivers/<id>` - Update driver
- `DELETE /api/drivers/<id>` - Delete driver

### Routes
- `GET /api/routes/` - List routes
- `GET /api/routes/<id>` - Get route with bin sequence
- `POST /api/routes/optimize` - Optimize route for a zone
- `POST /api/routes/generate-all` - Generate all zone routes
- `PUT /api/routes/<id>/start` - Start route
- `PUT /api/routes/<id>/complete` - Complete route
- `PUT /api/routes/<id>/bins/<rbId>/collect` - Record bin collection

### Predictions
- `GET /api/predictions/bin/<id>` - Get predictions for bin
- `POST /api/predictions/bin/<id>/generate` - Generate prediction
- `POST /api/predictions/generate-all` - Generate all predictions
- `GET /api/predictions/at-risk` - Bins at overflow risk

### Dashboard
- `GET /api/dashboard/overview` - Overview stats
- `GET /api/dashboard/waste-trend` - Waste trend data
- `GET /api/dashboard/fuel-consumption` - Fuel data
- `GET /api/dashboard/truck-utilization` - Truck load data
- `GET /api/dashboard/collection-performance` - Performance data
- `GET /api/dashboard/zone-stats` - Zone statistics

### Map
- `GET /api/map/all-data` - All map data (bins, trucks, routes)

### Notifications
- `GET /api/notifications/` - List notifications
- `GET /api/notifications/unread-count` - Unread count
- `PUT /api/notifications/<id>/read` - Mark read
- `PUT /api/notifications/read-all` - Mark all read

### Reports
- `GET /api/reports/daily` - Daily report
- `GET /api/reports/weekly` - Weekly report
- `GET /api/reports/monthly` - Monthly report
