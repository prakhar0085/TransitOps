# TransitOps – Smart Transport Operations Platform

TransitOps is a modern full-stack web application designed for logistics, transport operators, and fleet manager operations. It streamlines the lifecycle of vehicles, drivers, trip dispatches, maintenance operations, and fuel cost analytics. Built for high-velocity hackathons, it prioritizes robust real-time business logic, clean MVC structure, and a premium UX with dark mode support.

---

## 🛠️ Tech Stack

### Frontend
- **React.js & Vite** for rapid rendering and instant hot module replacement.
- **Tailwind CSS (v3)** with custom HSL-tailored colors (sky/indigo, success-green, warning-amber, danger-red) and smooth micro-animations.
- **Recharts** for interactive data visualizations (operational costs, fuel efficiency, ROI tracking).
- **React Router DOM** for declarative, permission-guarded routes.
- **Lucide React** for sharp, vector-perfect icons.
- **React Hot Toast** for beautiful status updates and alerts.
- **jsPDF** for direct client-side report compilation with embedded table formatting.

### Backend
- **Node.js & Express.js** following MVC architecture.
- **MongoDB & Mongoose (v8)** for data persistence, schema validations, and indexing.
- **JSON Web Token (JWT) & cookie-parser** for secure, role-based session state.
- **Nodemon** for smooth backend reloading in development.

---

## ⚙️ Role-Based Access Matrix

| Role | Dashboard | Vehicles CRUD | Drivers CRUD | Trips CRUD / Dispatch | Maintenance Management | Expense Ledger | Reports |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Fleet Manager** | Yes | Yes | View Only | View Only | Yes | View Only | Yes |
| **Dispatcher** | Yes | Yes | Yes | Yes | No | View Only | No |
| **Safety Officer** | Yes | View Only | Yes | View Only | No | No | No |
| **Financial Analyst** | Yes | View Only | View Only | View Only | No | Yes | Yes |

---

## 🏃 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org) (v18+ recommended)
- [MongoDB](https://www.mongodb.com) running locally or a MongoDB Atlas URI.

### 2. Installation

Clone and install dependencies for both the backend and frontend:

```bash
# Clone the repository
git clone https://github.com/your-username/TransitOps.git
cd TransitOps

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/transitops
JWT_SECRET=transitops_super_secret_jwt_key_hackathon_2026
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 4. Database Seeding

Populate the database with rich mock data (15+ vehicles, 12+ drivers, 20+ trips, expenses, maintenance logs) using the seeding script:

```bash
cd backend
node seed/seed.js
```

### 5. Running the Application

Start both the backend server and Vite frontend in development mode:

```bash
# Start backend (from backend directory)
npm run dev

# Start frontend (from frontend directory)
npm run dev
```

The frontend will run at [http://localhost:5173](http://localhost:5173) and the backend API at [http://localhost:5000](http://localhost:5000).

---

## 🧭 End-to-End Demo Workflow Guide

To experience the automated business logic of TransitOps, execute the following steps:

1. **Login as Dispatcher:** Log in using `dispatcher@transitops.com` and password `password123`.
2. **Register Vehicle & Driver:**
   - Under **Vehicles**, click **Register Vehicle**. Add a vehicle with ID `Van-05`, capacity `1000 kg`, and starting odometer `10000 km`.
   - Under **Drivers**, click **Register Driver**. Register `Alex` with a valid HMV license.
3. **Dispatch a Cargo Trip:**
   - Go to **Trips** -> **New Trip**. Create a route from `Bengaluru` to `Chennai` (Cargo Weight: `450 kg`). Select `Van-05` and `Alex`.
   - Click the **Play** button to dispatch. Notice the vehicle and driver statuses change to `On Trip`.
4. **Complete Trip:**
   - Click the green **Checkmark** on the dispatched trip.
   - Enter `10350 km` for final odometer, `35 Liters` for fuel, and `3500` for fuel cost.
   - Click **Mark Completed**. The vehicle and driver are released back to `Available`. A fuel expense is automatically generated.
5. **Schedule Maintenance:**
   - Logout, and login as **Fleet Manager** (`fleet@transitops.com` / `password123`).
   - Go to **Maintenance** -> **Schedule Maintenance**. Choose `Van-05` for an `Oil Change`.
   - Click **Start** to begin servicing (vehicle status transitions to `In Shop`).
   - *Validation check:* Attempting to create a new trip as Dispatcher will show that `Van-05` is no longer selectable in the available vehicles dropdown.
6. **Release Vehicle:**
   - On the **Maintenance** page, click the checkmark to complete the service. Enter final servicing cost (`₹4,200`).
   - The vehicle transitions back to `Available` and a maintenance expense is logged.
7. **Reports:**
   - Go to the **Reports** page to view live cost aggregations, vehicle-specific ROI metrics, and export data in PDF or CSV formats.
