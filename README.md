# Inventory Management System

## How to Run

1. Create backend `.env` with your values:

   - `PORT=4000`
   - `MONGODB_URI=mongodb://localhost:27017/inventory_db`
   - `JWT_SECRET=K7f9!pT3#vL8xR2@qW4zS1&bH5mN0dY6`
   - `EMAIL_HOST=your-smtp-host`
   - `EMAIL_PORT=587`
   - `EMAIL_USER=your-smtp-user`
   - `EMAIL_PASS=your-smtp-pass`
   - `EMAIL_FROM="Inventory System <no-reply@example.com>"`

2. Install dependencies:
   - `npm install`
   - `cd backend && npm install`
   - `cd ../frontend && npm install`
   - `cd ..`

3. Start project:
   - `npm start`

4. Open in browser:
   - `http://localhost:3000`

Features

- Admin can add/edit/delete products.
- Admin can place orders; sellers receive email notifications.
- OTP login via email; users are auto-created on first login.

## Troubleshooting

- App crashes immediately on start:
  - Ensure `backend/.env` exists with `MONGODB_URI` and `JWT_SECRET`.
  - Make sure MongoDB is running and reachable at `MONGODB_URI`.
  - Backend retries MongoDB connection up to 5 times with delays.
  - Email settings are optional; missing SMTP will skip sending without crashing.

- Test backend health:
  - `curl http://localhost:4000/api/health`