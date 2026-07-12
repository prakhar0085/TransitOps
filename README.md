# TransitOps — Smart Fleet & Transport Operations Platform

> A full-stack enterprise SaaS dashboard built for real-time fleet management, trip dispatch, driver compliance, and operational cost analytics. Designed with Microsoft Fluent Design principles for a clean, professional B2B experience.

---

## 🚀 Features at a Glance

| Module | Capabilities |
| :--- | :--- |
| **Dashboard** | Live KPI tiles, fleet status breakdown, revenue vs. cost bar chart, top-performing vehicles, and driver license compliance alerts |
| **Vehicles** | Register, filter, update, and retire vehicles. Grid & list view. Status lifecycle tracking (`Available → On Trip → In Shop → Retired`) |
| **Drivers** | Driver registry with license compliance tracking, safety scoring, region filters. Grid & list view with expiry badge indicators |
| **Trips** | Create, dispatch, and complete freight trips. Visual lifecycle stepper. Auto fuel expense generation on completion |
| **Maintenance** | Schedule and manage vehicle service logs. Status transitions (`Available → In Shop → Available`). Expense auto-logging |
| **Fuel Expenses** | Paginated expense ledger with filtering by vehicle, date range, and expense type. CSV & PDF export |
| **Reports & Analytics** | Revenue vs. cost bar chart, per-vehicle ROI breakdown, fleet utilization trends. PDF & CSV export |
| **Settings** | User profile management, password change, theme persistence |

---

## 🛠️ Tech Stack

### Frontend
- **React 18 + Vite** — fast HMR dev server, optimized production builds
- **Tailwind CSS v3** — utility-first styling with Microsoft Fluent Design color tokens
- **Microsoft Fluent Design System** — `Segoe UI` typography, sharp-corner cards (`rounded-md`), flat borders, `#0f6cbd` brand blue, `#f3f3f3` light canvas
- **Recharts** — interactive bar, line, and pie charts for operational analytics
- **React Router DOM v6** — declarative, permission-guarded client-side routing
- **Lucide React** — crisp vector icons (20px standard)
- **React Hot Toast** — non-blocking status feedback toasts
- **Axios** — HTTP client with API base URL proxy
- **jsPDF + html2canvas** — client-side report PDF generation

### Backend
- **Node.js + Express.js** — REST API following MVC architecture
- **MongoDB + Mongoose v8** — document persistence, schema validation, compound indexing
- **JSON Web Token (JWT)** — stateless, role-scoped authentication via HTTP-only cookies
- **cookie-parser** — secure cookie handling
- **Nodemon** — live-reload in development
- **bcryptjs** — password hashing

---

## ⚙️ Role-Based Access Control (RBAC)

| Role | Dashboard | Vehicles | Drivers | Trips | Maintenance | Fuel Expenses | Reports |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Fleet Manager** | ✅ | ✅ Full CRUD | 👁 View | 👁 View | ✅ Full CRUD | 👁 View | ✅ |
| **Dispatcher** | ✅ | ✅ Full CRUD | ✅ Full CRUD | ✅ Full CRUD + Dispatch | ❌ | 👁 View | ❌ |
| **Safety Officer** | ✅ | 👁 View | ✅ Full CRUD | 👁 View | ❌ | ❌ | ❌ |
| **Financial Analyst** | ✅ | 👁 View | 👁 View | 👁 View | ❌ | ✅ Full CRUD | ✅ |

---

## 🏃 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) v18 or later
- A MongoDB instance — local (`mongodb://127.0.0.1:27017`) or [MongoDB Atlas](https://www.mongodb.com/atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/TransitOps.git
cd TransitOps
```

### 2. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/transitops
JWT_SECRET=transitops_super_secret_jwt_key_hackathon_2026
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> **Using MongoDB Atlas?** Replace `MONGODB_URI` with your Atlas connection string, e.g.:
> `MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxx.mongodb.net/?appName=Cluster0`

### 4. Seed the Database

Populate the database with rich mock data — 15+ vehicles, 12+ drivers, 25+ trips, maintenance logs, and fuel expense records:

```bash
cd backend
node seed/seed.js
```

### 5. Run the Application

Open two terminals and start both servers:

```bash
# Terminal 1 — Backend API (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend Vite Dev Server (port 5173)
cd frontend
npm run dev
```

Visit **[http://localhost:5173](http://localhost:5173)** to open the app.

---

## 🔑 Seeded Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| Fleet Manager | `fleet@transitops.com` | `password123` |
| Dispatcher | `dispatcher@transitops.com` | `password123` |
| Safety Officer | `safety@transitops.com` | `password123` |
| Financial Analyst | `finance@transitops.com` | `password123` |

---

## 🧭 End-to-End Demo Workflow

Follow this sequence to showcase the full business logic of TransitOps:

### Step 1 — Dispatch a Trip (Dispatcher role)
1. Login as `dispatcher@transitops.com` / `password123`
2. Go to **Vehicles** → **Register Vehicle**: e.g., `VAN-05`, capacity `1000 kg`, odometer `10000 km`
3. Go to **Drivers** → **Add Driver**: name `Alex`, HMV license, valid expiry date
4. Go to **Trips** → **New Trip**: route `Bengaluru → Chennai`, cargo `450 kg`, select `VAN-05` and `Alex`
5. Click the **▶ Dispatch** button — vehicle and driver statuses instantly change to `On Trip`

### Step 2 — Complete the Trip
1. On the Trips page, click the green **✓ Complete** button next to the dispatched trip
2. Enter: Final odometer `10350 km`, Fuel consumed `35 L`, Fuel cost `₹3500`
3. Click **Mark Completed** — vehicle/driver return to `Available`; a fuel expense record is auto-created

### Step 3 — Schedule Maintenance (Fleet Manager role)
1. Logout → Login as `fleet@transitops.com` / `password123`
2. Go to **Maintenance** → **Schedule Maintenance**: select `VAN-05`, type `Oil Change`
3. Click **▶ Start** — vehicle transitions to `In Shop`
4. *(Validation check:* As Dispatcher, `VAN-05` will no longer appear in the available vehicle dropdown)

### Step 4 — Complete Maintenance
1. On the Maintenance page, click the **✓ Complete** button for `VAN-05`
2. Enter servicing cost `₹4200` — vehicle returns to `Available`, maintenance expense is logged

### Step 5 — View Reports
1. Navigate to **Reports & Analytics**
2. View live revenue vs. cost charts, per-vehicle ROI, and fleet utilization
3. Export data as **PDF** or **CSV**

---

## 🗂️ Project Structure

```
TransitOps/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Route handlers (vehicles, drivers, trips, etc.)
│   ├── middleware/       # Auth guard, role-check, error handler
│   ├── models/          # Mongoose schemas (User, Vehicle, Driver, Trip, Maintenance, FuelExpense)
│   ├── routes/          # Express route definitions
│   ├── seed/            # Database seeding script
│   ├── services/        # Business logic layer
│   ├── utils/           # JWT helpers, response formatters
│   └── server.js        # Express app entry point
│
└── frontend/
    └── src/
        ├── components/  # TopNav, Sidebar, StatusBadge, ConfirmDialog, Skeletons
        ├── context/     # AuthContext (user session, JWT decode)
        ├── hooks/       # useDarkMode
        ├── layouts/     # DashboardLayout (Sidebar + TopNav + Outlet)
        ├── pages/       # Dashboard, Vehicles, Drivers, Trips, Maintenance, FuelExpenses, Reports, Settings, Login
        └── main.jsx     # React root, Axios base URL config
```

---

## 🎨 Design System

TransitOps uses a **Microsoft Fluent Design**-inspired theme:

| Token | Light Mode | Dark Mode |
| :--- | :--- | :--- |
| Canvas background | `#f3f3f3` | `#202020` |
| Card / Panel | `#ffffff` | `#292929` |
| Border | `#e0e0e0` | `#333333` |
| Brand accent (Blue) | `#0f6cbd` | `#2881e0` |
| Success (Green) | `#107c41` | `#107c41` |
| Warning (Orange) | `#d83b01` | `#d83b01` |
| Danger (Red) | `#a80000` | `#a80000` |
| Typography | `Segoe UI`, system-ui | same |

Dark mode is toggled via the sun/moon icon in the top navigation and persisted in `localStorage`.

---

## 📄 License

This project was built for a hackathon. Open-source under the [MIT License](LICENSE).
