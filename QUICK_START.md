# Quick Start Guide

## Starting the Server

```bash
# Development mode (auto-reload on file changes)
npm run dev

# Production mode
npm start
```

Server will run at: `http://localhost:5000`

## Test Accounts

After running `npm run seed`:

| Role       | Email                    | Password         |
|------------|--------------------------|------------------|
| User       | user@example.com         | Test@123         |
| Superadmin | superadmin@example.com   | SuperAdmin@123   |

## Quick API Test

### 1. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "Test@123"}'
```

Copy the `token` from the response.

### 2. Get All Plans
```bash
curl http://localhost:5000/api/plans
```

### 3. Join a Plan
```bash
curl -X POST http://localhost:5000/api/plans/PLAN_ID/join \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Replace `PLAN_ID` and `YOUR_TOKEN` with actual values.

## Common Commands

```bash
# Install dependencies
npm install

# Seed database with test users
npm run seed

# Check server health
curl http://localhost:5000/health

# View server logs (if running with npm run dev)
# Check terminal where you started the server
```

## Troubleshooting

### Server won't start
- Check if port 5000 is available: `lsof -i :5000`
- Check if MongoDB is running: `sudo systemctl status mongod`

### Can't login
- Make sure you've run `npm run seed` first
- Check MongoDB is running and connected

### 500 Error on join plan
- Check server logs for detailed error messages
- Make sure you're using a valid JWT token
- Ensure the plan ID exists

## Need More Help?

See `README.md` for complete documentation.
