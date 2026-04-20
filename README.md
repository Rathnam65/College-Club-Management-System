# 🏛️ CampusConnect — College Clubs & Events Management System

A full-stack web application for managing college clubs, events, and circulars with role-based access control.

---

## 📁 Folder Structure

```
college-clubs/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Club.js
│   │   ├── Event.js
│   │   └── Circular.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── clubs.js
│   │   ├── events.js
│   │   └── circulars.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── uploads/          ← auto-created
│   ├── server.js
│   ├── seed.js
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── css/
    │   └── main.css
    ├── js/
    │   ├── api.js
    │   └── nav.js
    ├── index.html
    ├── clubs.html
    ├── events.html
    ├── circulars.html
    ├── login.html
    └── dashboard.html
```

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** v16+ installed
- **MongoDB** running locally (`mongod`) OR a MongoDB Atlas URI

---

### Step 1 — Install Backend Dependencies

```bash
cd college-clubs/backend
npm install
```

---

### Step 2 — Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/college_clubs
JWT_SECRET=college_clubs_super_secret_jwt_key_2024
JWT_EXPIRES_IN=7d
```

For MongoDB Atlas, replace the URI with your connection string.

---

### Step 3 — Seed the Database

```bash
cd backend
node seed.js
```

This creates:
| Role         | Email                  | Password       |
|--------------|------------------------|----------------|
| Super Admin  | admin@college.edu      | admin123       |
| Tech Admin   | techclub@college.edu   | tech123        |
| Cultural Admin | cultural@college.edu | cultural123    |
| Sports Admin | sports@college.edu     | sports123      |

---

### Step 4 — Start the Backend Server

```bash
npm start
# or for development with auto-reload:
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### Step 5 — Open the Frontend

The frontend is plain HTML/CSS/JS — open it in any of these ways:

**Option A — VS Code Live Server** (recommended)
1. Install the "Live Server" extension in VS Code
2. Right-click `frontend/index.html` → "Open with Live Server"

**Option B — Any HTTP server**
```bash
cd frontend
npx serve .
# Opens at http://localhost:3000
```

**Option C — Direct file open**
Open `frontend/index.html` directly in your browser.
> Note: Some browsers restrict `fetch()` from `file://` URLs. Use a server for best results.

---

## 🔑 User Roles & Features

### 👤 Visitor (No Login)
- View all clubs with details
- View approved events
- View & download circulars

### 🔵 Club Admin
- Login → Dashboard
- Edit own club details (name, description, logo, etc.)
- Add events (submitted as "Pending")
- View their events and status

### ⭐ Super Admin
- Full dashboard access
- Add / edit / delete clubs
- Assign club admins (via database)
- Post circulars (with PDF/image upload)
- Approve or reject events
- View all events across all clubs

---

## 📡 API Reference

### Auth
| Method | Endpoint          | Description          |
|--------|-------------------|----------------------|
| POST   | /api/auth/login   | Login with email+pass|
| GET    | /api/auth/me      | Get logged-in user   |

### Clubs
| Method | Endpoint              | Auth Required |
|--------|-----------------------|---------------|
| GET    | /api/clubs            | No            |
| GET    | /api/clubs/:id        | No            |
| POST   | /api/clubs            | Super Admin   |
| PUT    | /api/clubs/:id        | Admin/Club    |
| DELETE | /api/clubs/:id        | Super Admin   |

### Events
| Method | Endpoint                   | Auth Required |
|--------|----------------------------|---------------|
| GET    | /api/events                | No (approved) |
| GET    | /api/events/all            | Any Admin     |
| GET    | /api/events/:id            | No            |
| POST   | /api/events                | Any Admin     |
| PUT    | /api/events/:id/status     | Super Admin   |
| DELETE | /api/events/:id            | Any Admin     |

### Circulars
| Method | Endpoint             | Auth Required |
|--------|----------------------|---------------|
| GET    | /api/circulars       | No            |
| GET    | /api/circulars/all   | Super Admin   |
| POST   | /api/circulars       | Super Admin   |
| DELETE | /api/circulars/:id   | Super Admin   |

---

## ⚙️ Technical Details

| Layer      | Technology                  |
|------------|-----------------------------|
| Frontend   | HTML5, CSS3, Vanilla JS     |
| Backend    | Node.js + Express           |
| Database   | MongoDB + Mongoose          |
| Auth       | JWT (JSON Web Tokens)       |
| Uploads    | Multer → `/uploads/` folder |
| Passwords  | bcryptjs (hashed)           |

---

## 🎨 Frontend Pages

| Page            | File             | Description                          |
|-----------------|------------------|--------------------------------------|
| Home            | index.html       | Hero slider, events, clubs, circulars|
| Clubs           | clubs.html       | Browse clubs + click for details     |
| Events          | events.html      | Browse approved events               |
| Circulars       | circulars.html   | View / download official notices     |
| Admin Login     | login.html       | JWT-based login                      |
| Dashboard       | dashboard.html   | Role-based admin interface           |

---

## 🛠️ Troubleshooting

**MongoDB connection error:**
Make sure MongoDB is running: `mongod --dbpath /data/db`

**CORS errors in browser:**
The backend has CORS enabled for all origins. If issues persist, check that the backend is running on port 5000.

**File uploads not showing:**
Ensure the `backend/uploads/` folder exists (it's auto-created on first server start).

**Token expired:**
Simply log out and log back in. Default token expiry is 7 days.

---

## 📝 Adding More Users

Run this Node.js snippet (or add to seed.js):
```js
await User.create({
  name: 'New Club Admin',
  email: 'newclub@college.edu',
  password: 'password123',   // will be hashed automatically
  role: 'clubadmin',
  club: '<club ObjectId here>'
});
```

---

*Built with ❤️ for campus management*
