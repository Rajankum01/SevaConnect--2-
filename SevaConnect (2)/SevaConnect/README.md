# SevaConnect

**Smart Local Services & Community Help Platform** — a MERN-stack diploma
CSE final-year project.

## 1. Overview

SevaConnect brings local services (electricians, plumbers, tutors...)
and local jobs together in one platform,
with role-based accounts for **Users**, **Providers**, and an **Admin**.

## 2. Features

- Landing page with hero search, category grid, and CTA
- Filtered search for Services and Jobs
- JWT authentication with bcrypt-hashed passwords, role-based access
- Service booking flow: request → accept/reject → status updates → review
- Ratings & reviews (one review per completed booking)
- User Dashboard — bookings, cancel requests
- Provider Dashboard — manage services, respond to booking requests, earnings
- Admin Dashboard — platform stats, manage/verify/delete users
- In-app notifications (bell icon): provider gets new/cancelled requests, user gets Accepted / In Progress / Completed / Cancelled updates (auto-refresh every 15 s)
- Provider profile popup (details + customer reviews) from "View Profile" on the Services page
- SevaBot — rule-based demo chat assistant that suggests a service category
- Password reset flow (forgot/reset password with expiring tokens)
- Pagination on Services and Jobs
- Leaflet/OpenStreetMap map view for Services (List/Map toggle)
- Cloudinary-backed image uploads
- Toast notifications, loading skeletons, empty/error states, 404 page

## 3. Tech stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, React Hot Toast, Leaflet + React-Leaflet, Lucide React icons, plain CSS3
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, dotenv, CORS, Morgan, Multer + Cloudinary

## 4. Folder structure

```
SevaConnect/
├── backend/
│   ├── config/db.js
│   ├── controllers/   # auth, service, booking, review, job, admin
│   ├── middleware/    # authMiddleware (protect/authorize), errorMiddleware
│   ├── models/        # User, Service, Booking, Review, Job, JobApplication
│   ├── routes/        # one file per resource, mounted in server.js
│   ├── utils/         # generateToken.js, seedData.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx, App.jsx, index.css
        ├── context/AuthContext.jsx       # global auth state
        ├── services/api.js               # axios instance (attaches JWT)
        ├── data/                         # categories.js + old demo data (unused fallback)
        ├── layouts/                      # MainLayout, DashboardLayout
        ├── components/                   # Navbar, Footer, SevaBot, BookingModal,
        │                                  ProviderProfileModal, ProtectedRoute, Skeleton, StatCard
        ├── pages/                        # Home, Services, Jobs,
        │                                  About, Contact, Login, Register, NotFound, ComingSoon
        ├── user/UserDashboard.jsx
        ├── provider/ProviderDashboard.jsx
        └── admin/AdminDashboard.jsx
```

## 5. Installation

### Backend

```bash
cd SevaConnect/backend
npm install
cp .env.example .env
```

Edit `.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/sevaconnect
JWT_SECRET=replace_this_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
PORT=5000

# Optional — only needed for image uploads (service photos).
# Free account at cloudinary.com; without these, POST /api/upload
# returns a clear "check Cloudinary credentials" error.
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### Frontend

```bash
cd SevaConnect/frontend
npm install
```

## 6. MongoDB setup

Use a local MongoDB instance, or a free MongoDB Atlas cluster, and paste
its connection string into `MONGO_URI`.

## 7. Seed demo data

With MongoDB running and `.env` configured:

```bash
cd SevaConnect/backend
npm run seed
```

This creates:
- Admin: `admin@sevaconnect.in` / `admin123`
- Demo user: `user@sevaconnect.in` / `user1234`
- 8 provider accounts (password `provider123`) with services
- 10 jobs, 1 sample review

## 8. Running the backend

```bash
cd SevaConnect/backend
npm run dev       # http://localhost:5000
```

Health check: `curl http://localhost:5000/api/health`

## 9. Running the frontend

```bash
cd SevaConnect/frontend
npm run dev        # http://localhost:5173
```

## 10. API documentation

All routes are prefixed with `/api`. Protected routes need
`Authorization: Bearer <token>`.

**Auth**
```
POST   /auth/register                { name, email, phone, password, confirmPassword, location, role }
POST   /auth/login                   { email, password }
GET    /auth/me                      (protected)
POST   /auth/forgot-password         { email }  → returns a demo reset link (no email service configured)
PUT    /auth/reset-password/:token   { password }
```

**Services**
```
GET    /services             ?q&category&location&minRating&maxPrice&sort&page&limit
GET    /services/:id
GET    /services/provider/mine     (protected, provider)
POST   /services              (protected, provider)   { title, category, description, price, location, experience, images, lat, lng }
PUT    /services/:id          (protected, owner/admin)
DELETE /services/:id          (protected, owner/admin)
```

**Bookings**
```
POST   /bookings                    (protected)   { service, date, time, address, description, contactNumber }
GET    /bookings/my                 (protected)
GET    /bookings/provider           (protected, provider)
PUT    /bookings/:id/status         (protected)   { status }
```

**Reviews**
```
POST   /reviews                     (protected)   { booking, rating, comment }
GET    /reviews/provider/:id
```

**Jobs**
```
GET    /jobs                  ?q&type&location&page&limit
GET    /jobs/:id
POST   /jobs                  (protected)
PUT    /jobs/:id              (protected, poster/admin)
DELETE /jobs/:id              (protected, poster/admin)
POST   /jobs/:id/apply        (protected)
```

**Notifications**
```
GET    /notifications         (protected)   my latest notifications + unreadCount
PUT    /notifications/read-all  (protected)
PUT    /notifications/:id/read  (protected)
```

**Uploads**
```
POST   /upload                (protected)   multipart/form-data, field name "image"
                               → { url, publicId }  (Cloudinary-hosted)
```

**Admin**
```
GET    /admin/stats                  (protected, admin)   includes bookingsByStatus for charts
GET    /admin/users                  ?role   (protected, admin)
DELETE /admin/users/:id              (protected, admin)
PUT    /admin/users/:id/verify       { isVerified }  (protected, admin)
PUT    /admin/services/:id/verify    (protected, admin)
DELETE /admin/reviews/:id            (protected, admin)
```

## 11. Screenshots

_Add screenshots here after running the app locally._

## 12. Future improvements

- Real AI API behind SevaBot (currently rule-based/demo — clearly marked in code)
- Email delivery for password reset links (currently shown directly in the UI as a demo)
- Server-side geocoding so newly-added services auto-populate map coordinates
- Profile photo upload during registration (Cloudinary upload route already supports it — just needs a logged-in "Edit Profile" screen)
- Infinite scroll as an alternative to page-number pagination
