# Admin & Payments Backend (Node.js)

A production-ready backend built with Node.js and PostgreSQL, featuring authentication, role-based access control, admin APIs, and Stripe payments with secure webhook handling.

This project is designed to reflect real-world backend systems used in SaaS products and internal admin dashboards.

---

## 🚀 Features

### Authentication & Authorization
- User registration and login
- JWT-based authentication
- Role-Based Access Control (RBAC)
- Protected routes for admin-only access

### Admin Dashboard APIs
- List users with pagination, filtering, and sorting
- Update user roles
- Soft delete users
- Audit logs for admin actions

### Payments (Stripe)
- Create Stripe payment intents
- Secure webhook verification
- Payment status persisted in PostgreSQL
- Admin view of all payments with filters

### API Documentation
- Swagger (OpenAPI) documentation available at `/docs`

---

## 🧱 Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT
- **Payments:** Stripe (Payment Intents + Webhooks)
- **Validation:** Zod
- **Logging:** Pino
- **Documentation:** Swagger / OpenAPI

---

## 📂 Project Structure

src/
├── controllers/
├── routes/
├── middlewares/
├── db/
├── config/
├── schemas/
├── utils/
├── app.js
└── server.js


---

## 🔐 Environment Variables

Create a `.env` file using the template below:



PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx


---

## ▶️ Running Locally

```bash
# Install dependencies
npm install

# Start server
npm run dev


Server will run at:

http://localhost:3000

🧪 API Documentation

Swagger UI is available at:

http://localhost:3000/docs


Use the Authorize button to test protected routes with a JWT token.

🩺 Health Check
GET /health


Response:

{ "status": "ok" }

💳 Payments Flow (High Level)

Client requests payment intent

Server creates Stripe Payment Intent

Client completes payment on frontend

Stripe sends webhook to backend

Backend verifies webhook signature

Payment status updated in database

Payment success is determined only via webhooks, never from the client.

🔑 Admin Access

Admin-only routes are protected using:

authenticate → authorize("admin")


Admins can:

Manage users

View payments

Audit sensitive actions

🌐 Deployment

The backend is deployed to production and connected to a cloud PostgreSQL database.

Production URL can be added here if public.

📌 Notes

This project focuses on backend architecture and security.

No frontend is included.

Built as a portfolio-grade, freelance-ready backend.

👤 Author

Backend Developer focused on Node.js, PostgreSQL, and payment systems.
