# Freelance Manager

## Tech Stack
- Backend: Node.js (Express)
- Frontend: React
- Database: MongoDB

## Structure
- `/backend`: Node.js API, kết nối MongoDB, các route mẫu (users, auth, tasks)
- `/frontend`: React app, các trang Home, Tasks, Login, Register

## Hướng dẫn khởi động

### Backend
1. Cài đặt dependencies:
   ```cmd
   cd backend
   npm install
   ```
2. Khởi động server:
   ```cmd
   npm run dev
   ```

### Frontend
1. Cài đặt dependencies:
   ```cmd
   cd frontend
   npm install
   ```
2. Khởi động React app:
   ```cmd
   npm start
   ```

### MongoDB
- Đảm bảo MongoDB đang chạy ở `mongodb://localhost:27017/freelance_manager`.

## Ghi chú
- Đây là scaffold cho hệ thống Freelance Manager, hỗ trợ authentication with roles, Kanban task board, realtime updates, và thanh toán escrow (Stripe skeleton).

---

## New Features Added (Tasks & Payments)

Follow these steps to run the new features introduced for the Freelancer platform (Authentication with roles, Kanban tasks, realtime updates, Stripe escrow skeleton):

1. Backend additional dependencies (from project root in `backend`):
   ```cmd
   npm install bcryptjs jsonwebtoken stripe socket.io body-parser
   ```

2. Add environment variables in `backend/.env`:
   - MONGO_URI=mongodb://localhost:27017/freelance_manager
   - JWT_SECRET=your_jwt_secret
   - STRIPE_SECRET_KEY=sk_test_...
   - STRIPE_WEBHOOK_SECRET=whsec_... (if using webhooks)

3. Seed sample users (creates a Client and a Freelancer):
   ```cmd
   node seeder-users.js
   ```

4. Start backend and frontend:
   - Backend: `npm run dev` in `/backend`
   - Frontend: `npm install` then `npm start` in `/frontend`

5. Frontend:
   - Login / Register pages are ready.
   - Visit `/tasks` after logging in to see the Kanban board (drag & drop).

Notes:
- Stripe webhook handler is a skeleton; you must configure your endpoint URL in Stripe dashboard and set `STRIPE_WEBHOOK_SECRET`.

Tips for local testing:
- Install the Stripe CLI and run: `stripe listen --forward-to localhost:5000/api/payments/webhook` to forward events to your local server and get the `STRIPE_WEBHOOK_SECRET` value from the CLI output.
- For testing card payments locally, add `REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...` to `frontend/.env` and use the Payment modal on the `/tasks` page (Client role). Use test card numbers like `4242 4242 4242 4242`.
- Development helper: you can also call the backend endpoint `POST /api/payments/simulate-paid` (Client only) to simulate a successful payment and trigger UI updates immediately.
- Socket.io is initialized on backend; the frontend uses `socket.io-client` to receive `task:created` and `task:updated` events.

