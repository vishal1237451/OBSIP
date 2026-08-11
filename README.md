# 🍕 PizzaSlice - Full-Stack MERN Pizza Delivery & Inventory Platform

> A production-grade, full-stack pizza ordering and inventory management system built with **React.js**, **Node.js**, **Express.js**, **MongoDB**, **Socket.IO**, **Razorpay (Test Mode)**, **Nodemailer**, and **Node-Cron**.

---

## 📌 Table of Contents
- [Overview](#overview)
- [System Requirements](#system-requirements)
- [Tech Stack & Dependencies](#tech-stack--dependencies)
- [Project Directory Structure](#project-directory-structure)
- [Key Features](#key-features)
- [Architecture & Implementation Plan](#architecture--implementation-plan)
- [Environment Configuration](#environment-configuration)
- [Installation & Local Setup](#installation--local-setup)
- [API Route Documentation](#api-route-documentation)
- [Testing & Default Credentials](#testing--default-credentials)

---

## 📖 Overview

**PizzaSlice** provides an end-to-end gourmet pizza ordering experience for customers and a real-time management dashboard for pizzeria administrators.

- **User Portal**: Allows customers to register, verify email, build custom pizzas step-by-step (Base, Sauce, Cheese, Vegetables), calculate prices dynamically, checkout via Razorpay (Test Mode), and track their order status in real time via WebSockets.
- **Admin Portal**: Restricted administrative interface to manage ingredient stock levels, receive automated low-stock email alerts via `node-cron`, view incoming orders, and update order statuses live.

---

## 💻 System Requirements

Before running the application, ensure your environment meets the following requirements:

- **Node.js**: `v18.0.0` or higher (Tested on `Node.js v24.11.1`)
- **NPM**: `v9.0.0` or higher (Tested on `NPM 11.9.0`)
- **Operating System**: Windows / macOS / Linux
- **Database**: Local MongoDB instance (`mongodb://localhost:27017`) OR internet access (The application includes an automatic `mongodb-memory-server` fallback for zero-configuration execution).

---

## 🛠 Tech Stack & Dependencies

### Backend (`/backend`)
| Library / Package | Version | Purpose |
| :--- | :--- | :--- |
| **Express.js** | `^4.19.2` | Core web framework for REST API routing & middleware |
| **Mongoose** | `^8.3.1` | Object Data Modeling (ODM) for MongoDB |
| **Socket.IO** | `^4.7.5` | Real-time WebSocket connection for order tracking |
| **Razorpay** | `^2.9.2` | Payment gateway SDK (Test Mode integration) |
| **Nodemailer** | `^6.9.13` | Email dispatcher for account verification & admin alerts |
| **Node-Cron** | `^3.0.3` | Scheduled background task monitoring stock thresholds |
| **Jsonwebtoken** | `^9.0.2` | JWT-based authentication & authorization tokens |
| **Bcryptjs** | `^2.4.3` | Password hashing for secure user & admin authentication |
| **Cors** | `^2.8.5` | Cross-Origin Resource Sharing handling |
| **Dotenv** | `^16.4.5` | Environment variables management |
| **MongoMemoryServer** | `^9.2.0` | In-memory MongoDB fallback server for development |

### Frontend (`/frontend`)
| Library / Package | Version | Purpose |
| :--- | :--- | :--- |
| **React.js** | `^18.3.1` | Single Page Application (SPA) user interface |
| **Vite** | `^5.2.11` | Lightning-fast frontend build tool and dev server |
| **React Router DOM** | `^6.23.0` | Declarative routing for client-side navigation |
| **Socket.io-client** | `^4.7.5` | Real-time WebSockets client subscriber |
| **Lucide React** | `^0.378.0` | Clean vector iconography system |
| **Axios** | `^1.6.8` | Promise-based HTTP client with request interceptors |

---

## 📂 Project Directory Structure

```
pizza-delivery/
├── backend/
│   ├── src/
│   │   ├── config/              # Infrastructure setup
│   │   │   ├── db.js            # MongoDB connection & Memory Fallback
│   │   │   ├── razorpay.js      # Razorpay SDK initialization
│   │   │   └── mailer.js        # Nodemailer transporter & Ethereal setup
│   │   ├── models/              # Mongoose Data Schemas
│   │   │   ├── User.js          # Customer schema & bcrypt methods
│   │   │   ├── Admin.js         # Isolated Admin account schema
│   │   │   ├── Order.js         # Orders schema & item breakdown
│   │   │   ├── Inventory.js     # Stock levels & alert threshold schema
│   │   │   └── PizzaOption.js   # Preset pizza catalog schema
│   │   ├── controllers/         # Core business logic
│   │   │   ├── authController.js
│   │   │   ├── adminController.js
│   │   │   ├── pizzaController.js
│   │   │   ├── orderController.js
│   │   │   └── inventoryController.js
│   │   ├── routes/              # Express REST API endpoints
│   │   │   ├── authRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   ├── pizzaRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   └── inventoryRoutes.js
│   │   ├── middleware/          # Security & Error Middlewares
│   │   │   ├── auth.js          # User JWT validation
│   │   │   ├── adminAuth.js     # Admin JWT validation
│   │   │   └── errorHandler.js  # Global error catch block
│   │   ├── jobs/
│   │   │   └── stockCheckCron.js# node-cron scheduled inventory monitoring
│   │   ├── utils/
│   │   │   ├── jwt.js           # Token generation helpers
│   │   │   ├── emailTemplates.js# HTML email formatting
│   │   │   └── seed.js          # Database initial data seeder
│   │   ├── sockets/
│   │   │   └── orderSocket.js   # Socket.IO room broadcast emitter
│   │   └── server.js            # Express app & HTTP listener
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── user/            # Customer screens
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── PizzaBuilder.jsx
    │   │   │   ├── OrderSummary.jsx
    │   │   │   ├── OrderTracker.jsx
    │   │   │   ├── Login.jsx
    │   │   │   ├── Register.jsx
    │   │   │   ├── VerifyEmail.jsx
    │   │   │   ├── ForgotPassword.jsx
    │   │   │   └── ResetPassword.jsx
    │   │   └── admin/           # Administrative screens
    │   │       ├── Login.jsx
    │   │       ├── InventoryDashboard.jsx
    │   │       └── OrderManagement.jsx
    │   ├── components/          # Reusable UI components
    │   │   ├── Navbar.jsx
    │   │   ├── Footer.jsx
    │   │   ├── PizzaCard.jsx
    │   │   ├── Stepper.jsx
    │   │   ├── StatusBadge.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/             # Global Application State
    │   │   ├── AuthContext.jsx
    │   │   └── SocketContext.jsx
    │   ├── api/
    │   │   └── axios.js         # Pre-configured Axios instance with JWT interceptor
    │   ├── styles/
    │   │   └── global.css       # Design tokens & glassmorphic styles
    │   ├── main.jsx
    │   └── App.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚡ Key Features

### 👤 User Side
1. **User Registration & Email Verification**: Sign-up flow generating token-based verification links dispatched via Nodemailer.
2. **JWT Authentication & Authorization**: Secure login issuing 7-day JWT tokens for authenticated API requests.
3. **Forgot Password Flow**: Request email reset links to recover lost passwords safely.
4. **Gourmet Pizza Catalog**: Display preset chef-recommended pizzas ready for quick ordering.
5. **4-Step Custom Pizza Builder**:
   - **Step 1**: Choose a pizza base (5 options: Thin Crust, Thick Crust, Cheese Burst, Wheat Thin, Gluten-Free).
   - **Step 2**: Choose a sauce (5 options: Classic Tomato, Barbeque, Spicy Red, Garlic Parmesan, Pesto).
   - **Step 3**: Choose a cheese type (Mozzarella, Cheddar, Vegan Cheese, Gouda, Ricotta).
   - **Step 4**: Choose vegetables (multiselect with live stock validation).
   - Includes live price calculation and ingredient stock checks.
6. **Order Summary Page**: Itemized pricing breakdown, tax calculation, delivery address input, and Razorpay checkout trigger.
7. **Razorpay Checkout Integration**: Full integration supporting Razorpay Test Mode and payment signature verification.
8. **Real-Time Order Tracking**: Subscriber interface tracking order progression (`Order Received` → `In Kitchen` → `Sent to Delivery` → `Delivered`) via WebSockets.

### 🛡 Admin Side
1. **Isolated Admin Portal**: Dedicated login flow at `/admin/login` restricted to pizzeria managers.
2. **Live Inventory Dashboard**: View current stock of pizza bases, sauces, cheeses, and vegetables with threshold highlight warnings (< threshold).
3. **Automatic Stock Decrement**: Database automatically decrements ingredient stock when orders are confirmed.
4. **Manual Stock Adjustments**: Ability to edit stock quantities, threshold limits, and prices for any inventory item.
5. **Automated Stock Threshold Email Notifications**: `node-cron` scheduled background job checks stock levels periodically and sends HTML alert emails to the admin when items drop below configured thresholds.
6. **Order Management Panel**: View incoming customer orders, filter by status, and update order statuses.
7. **Real-Time WebSockets Status Broadcast**: Admin status updates trigger instant UI changes on user tracking screens without requiring page refreshes.

---

## ⚙️ Environment Configuration

The backend requires configuration variables defined in `pizza-delivery/backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pizza-delivery
JWT_SECRET=super_secret_jwt_pizza_key_2026!
RAZORPAY_KEY_ID=rzp_test_pizza_key_12345
RAZORPAY_KEY_SECRET=rzp_test_secret_67890
ADMIN_EMAIL=admin@pizzaslice.com
ADMIN_PASSWORD=AdminPass123!
LOW_STOCK_THRESHOLD=20
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
CLIENT_URL=http://localhost:5173
```

---

## 🚀 Installation & Local Setup

### Step 1: Clone or Navigate to Directory
```bash
cd d:\oasis\pizza-delivery
```

### Step 2: Set Up Backend
```bash
cd backend
npm install
npm start
```
*The backend server will automatically connect to MongoDB, seed initial inventory and preset pizza catalog data, start the `node-cron` job, and listen on port `5000`.*

### Step 3: Set Up Frontend
Open a new terminal window:
```bash
cd d:\oasis\pizza-delivery\frontend
npm install
npm run dev
```
*The frontend Vite dev server will start at `http://localhost:5173`.*

---

## 🛰 API Route Documentation

### 🔓 Authentication Routes (`/api/auth`)
- `POST /api/auth/register` - Register a new user account & send verification email
- `GET  /api/auth/verify-email` - Verify email token
- `POST /api/auth/login` - Authenticate user & return JWT token
- `POST /api/auth/forgot-password` - Trigger password reset email
- `POST /api/auth/reset-password` - Update password using token
- `GET  /api/auth/me` - Fetch authenticated user profile

### 🛡 Admin Routes (`/api/admin`)
- `POST /api/admin/login` - Authenticate admin credentials
- `GET  /api/admin/me` - Fetch authenticated admin profile
- `GET  /api/admin/stats` - Fetch dashboard analytics (Revenue, Order counts, Low-stock alerts)

### 🍕 Pizza Catalog Routes (`/api/pizzas`)
- `GET /api/pizzas` - Get preset gourmet pizza options
- `GET /api/pizzas/options` - Get categorized builder options (Bases, Sauces, Cheeses, Veggies)

### 📦 Inventory Routes (`/api/inventory`) *(Admin Only)*
- `GET /api/inventory` - Fetch all ingredient stock levels
- `PUT /api/inventory/:id` - Manually update stock quantity, threshold, or price
- `POST /api/inventory` - Add a new inventory item

### 🛍 Order Routes (`/api/orders`)
- `POST /api/orders/create-razorpay-order` - Create Razorpay order & validate ingredient stock *(User)*
- `POST /api/orders/verify-payment` - Verify payment signature & auto-decrement inventory *(User)*
- `GET  /api/orders/my-orders` - Get current user order history *(User)*
- `GET  /api/orders/detail/:id` - Get order details *(User)*
- `GET  /api/orders/admin/all` - Get all incoming orders *(Admin)*
- `PUT  /api/orders/admin/status/:id` - Update order status & trigger WebSockets broadcast *(Admin)*

---

## 🔑 Testing & Default Credentials

- **Admin Portal**: `http://localhost:5173/admin/login`
- **Default Admin Email**: `admin@pizzaslice.com`
- **Default Admin Password**: `AdminPass123!`

---

## 📜 License
This project is open source and available under the **MIT License**.
