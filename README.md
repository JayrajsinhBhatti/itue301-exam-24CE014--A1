# MediSlot – Clinic Appointment Booking System

MediSlot is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application built for the **ITUE301 Advanced Web Development Frameworks** practical examination (Set B). It enables patients to book and manage clinic appointments, prevents double-booking of doctor time slots, supports role-based access control, caches frequently read doctor data, and processes appointment reminders asynchronously using Node.js `EventEmitter`.

---

## Technology Stack

- **Frontend:** React, Vite, JavaScript, React Router DOM, React Context API, React Hooks (`useState`, `useEffect`, `useContext`), `React.lazy` & `Suspense`, Fetch API, CSS
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter`

---

## Folder Structure

```text
itue301-exam-[roll-number]-[batch]/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── seed/
│   │   └── seedDoctors.js
│   ├── utils/
│   │   └── generateAppointmentNo.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.css
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.css
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.css
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.css
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyAppointmentsPage.css
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas)

---

## MongoDB Setup

1. Ensure the local MongoDB service is running (default URI: `mongodb://127.0.0.1:27017/medislot`) or create a MongoDB Atlas cluster.
2. Set `MONGO_URI` in `backend/.env` accordingly.

---

## Environment Configuration

Copy the `.env.example` files to `.env` in both `backend/` and `frontend/`:

### `backend/.env`
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## Backend Installation & Execution

```bash
cd backend
npm install
npm run seed
```

Start the backend server using either:
```bash
node server.js
```
or:
```bash
npm start
```

The API server runs at `http://localhost:5000`.

### Doctor Seed & Development Credentials
Running `npm run seed` inside `backend/` safely inserts four doctors (including one unavailable doctor) and creates the development doctor login account without creating duplicates on re-runs:

- **Email:** `doctor@medislot.com`
- **Password:** `Doctor@123`
- **Role:** `doctor`

*(For local examination testing only. Public `/api/v1/auth/register` always creates `patient` accounts.)*

---

## Frontend Installation & Execution

```bash
cd frontend
npm install
npm run dev
```

For production build verification:
```bash
cd frontend
npm run build
npm run preview
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new patient (bcrypt hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT + safe user profile |
| `GET` | `/api/v1/doctors` | Public | List all doctors (cached with `node-cache`, 60s TTL) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle doctor `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment (server-side fee & slot-conflict check) |
| `GET` | `/api/v1/appointments/my` | Patient | Get logged-in patient's appointments sorted newest first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel a `booked` appointment (returns `403` for non-owners) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status: `booked → checked-in → in-consultation → completed` |

---

## Richardson Maturity Model

**Level Achieved:** **Level 2 (HTTP Verbs and Status Codes)**

MediSlot models domain resources with clean URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) paired with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not embed HATEOAS hypermedia control links in JSON payloads, so it achieves Level 2 rather than Level 3.

---

## Lazy Loading Bundle Size Comparison (Task 2)

Measured using `npm run build` (`vite build`) in `frontend/`:

| Measurement | Main JS Bundle Size | Separate DoctorPanel Chunk |
| :--- | :--- | :--- |
| Before lazy loading | `276.03 kB` (gzip: `87.09 kB`) | None (bundled into main JS) |
| After lazy loading | `276.73 kB` (gzip: `87.33 kB`) | `DoctorPanel-Cq4HLirJ.js` (`0.69 kB`, gzip: `0.46 kB`) |

---

## Cache MISS / HIT Response-Time Measurement (Task 5)

Record 3 `MISS` and 3 `HIT` response times for `GET http://localhost:5000/api/v1/doctors` in Postman:

| Request # | Cache Status (`X-Cache`) | Response Time (ms) |
| :--- | :--- | :--- |
| 1 | `MISS` | *(record from Postman)* |
| 2 | `MISS` | *(record from Postman)* |
| 3 | `MISS` | *(record from Postman)* |
| **Average MISS** | **`MISS`** | *(calculate average)* |
| 4 | `HIT` | *(record from Postman)* |
| 5 | `HIT` | *(record from Postman)* |
| 6 | `HIT` | *(record from Postman)* |
| **Average HIT** | **`HIT`** | *(calculate average)* |

**Interpretation:** *(Add one sentence interpreting the measured difference between your average `MISS` and `HIT` response times.)*

---

## Testing the Asynchronous Reminder Listener (Task 5)

1. Start the backend server (`npm start` or `node server.js`).
2. Send a valid `POST /api/v1/appointments` request with a patient JWT.
3. Observe the backend console:
   - `[REMINDER] start <timestamp> | Appointment ...` is logged when the event fires.
   - `[POST] [/api/v1/appointments] [201] [<ms> ms]` is logged immediately as the HTTP 201 response is sent.
   - `[REMINDER] done <timestamp> | SMS reminder simulated ...` is logged ~2 seconds later without blocking the API response.

---

## Scaling Analysis (Task 5)

Running three stateful backend instances behind a load balancer breaks in-memory `node-cache` (each instance holds stale or inconsistent `doctors:all` data after a `PATCH`), isolates `EventEmitter` events to the single process that handled the request, and creates a race condition where two concurrent `POST /appointments` on different instances pass `findOne` simultaneously and double-book the same slot. To preserve **stateless service design**, replace `node-cache` with a shared distributed cache such as Redis, offload `EventEmitter` jobs to a shared message broker/queue (e.g., RabbitMQ or BullMQ/Redis), and enforce slot uniqueness at the database layer using a unique partial index (`status: { $ne: "cancelled" }`) or atomic transactions.
