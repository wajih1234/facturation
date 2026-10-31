# 🧾 Facturation

A web application to digitize invoices for a company. An admin manages user accounts, and each user can create invoices, browse their history and download every invoice as a PDF.

Built with the **MERN stack** (MongoDB, Express, React, Node.js).

---

## ✨ Features

### Admin
- Secure login
- List of all users
- Create a user (email + password), then give the credentials to the user
- Edit a user's email or password
- Delete a user

### User
- Login with the credentials given by the admin
- Invoice history with the number, date, designation, amount HT and total TTC
- Create a new invoice (date, designation, amount) with a live preview of the 19% VAT and the total TTC
- Download any invoice as a PDF (company logo, stamp and a "PAYÉ" mark)
- Logout

### Security
- No public signup: only the admin creates accounts
- Passwords hashed with bcrypt
- JWT authentication (1-day token)
- Role-based access (`admin` / `user`) enforced on the backend
- A user can only read and download their own invoices
- VAT and total are calculated by the server, never trusted from the client

---

## 🛠️ Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React (Vite), React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Auth | JWT, bcryptjs |
| PDF | PDFKit |

---

## 📁 Project structure

```
facturation-app/
├── backend/
│   ├── assets/              # logo.png and cachet.png (company logo and stamp)
│   ├── config/db.js         # MongoDB connection
│   ├── controllers/         # auth, users, invoices logic
│   ├── middleware/          # protect (login check) and adminOnly
│   ├── models/              # User and Invoice schemas
│   ├── routes/              # API routes
│   ├── utils/               # PDF generator
│   ├── seedAdmin.js         # creates the first admin account
│   └── server.js
└── frontend/
    └── src/
        ├── api/             # configured Axios instance
        ├── components/      # Navbar, ProtectedRoute, modals
        ├── context/         # AuthContext (login / logout)
        └── pages/           # Login, AdminUsers, Invoices
```

---

## 🚀 Run it locally

### Prerequisites

- Node.js 18+
- MongoDB running locally (for example with MongoDB Compass)

### 1. Clone the repo

```bash
git clone https://github.com/wajih1234/facturation.git
cd facturation
```

### 2. Backend

```bash
cd backend
npm install
```

Create a `backend/.env` file:



Create the first admin account (run it once):

```bash
node seedAdmin.js
```

Start the server:

```bash
npm run dev
```

The API runs on http://localhost:5000.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
```

Create a `frontend/.env` file:

```
VITE_API_URL=http://localhost:5000
```

Start the app:

```bash
npm run dev
```

Open http://localhost:5173 and log in with the admin account you created.

### 4. Logo and stamp

Put the company's images in `backend/assets/` with these exact names:

- `logo.png`
- `cachet.png`

If they are missing, the PDF shows a dashed placeholder box instead.

---

## 🔌 API endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/login` | Public | Log in, returns a token and the user |
| `GET` | `/api/users` | Admin | List users |
| `POST` | `/api/users` | Admin | Create a user |
| `PUT` | `/api/users/:id` | Admin | Update a user's email or password |
| `DELETE` | `/api/users/:id` | Admin | Delete a user |
| `GET` | `/api/invoices` | User | List my invoices |
| `POST` | `/api/invoices` | User | Create an invoice |
| `GET` | `/api/invoices/:id` | User | Get one of my invoices |
| `GET` | `/api/invoices/:id/pdf` | User | Download an invoice as PDF |

Protected routes need the header `Authorization: Bearer <token>`.

---

## 🧮 How an invoice is calculated

The user enters the amount before tax (HT). The server computes:

- VAT = amount HT × 19%
- Total TTC = amount HT + VAT

Amounts are rounded to 3 decimals (Tunisian dinar). Invoice numbers are generated automatically, like `FAC-2026-0001`, and restart each year.

---

## 🗺️ Possible next steps

- Deployment (backend, frontend and a cloud MongoDB database)
- Company details and client name on the invoice
- Search and filters in the invoice history
- Password change by the user

---

## 👤 Author

**Zoro** ([@wajih1234](https://github.com/wajih1234))
