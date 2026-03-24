# Planning App Backend

A Node.js/Express REST API for a social planning application with MongoDB.

## Features

- User authentication with JWT
- Create, read, update, delete plans
- Join/leave plans
- Location-based plan filtering
- Role-based access control (user, admin, superadmin)

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn

## Installation

1. **Clone the repository** (if not already cloned)

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy `.env.example` to `.env` and update the values:
   ```bash
   cp .env.example .env
   ```

   Edit `.env`:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/planning-app
   JWT_SECRET=your_jwt_secret_key_here_change_in_production
   NODE_ENV=development
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running:
   ```bash
   # On Linux with systemd
   sudo systemctl start mongod
   
   # Or manually
   mongod
   ```

5. **Seed the database** (optional but recommended)
   ```bash
   npm run seed
   ```
   
   This creates:
   - Superadmin user: `superadmin@example.com` / `SuperAdmin@123`
   - Test user: `user@example.com` / `Test@123`

## Running the Server

### Development mode (with auto-reload)
```bash
npm run dev
```

### Production mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /health` - Check if server is running

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Plans
- `GET /api/plans` - Get all plans (with optional location filter)
- `GET /api/plans/:id` - Get plan by ID
- `POST /api/plans` - Create new plan (protected)
- `PUT /api/plans/:id` - Update plan (protected, creator only)
- `DELETE /api/plans/:id` - Delete plan (protected, creator only)
- `POST /api/plans/:id/join` - Join a plan (protected)
- `POST /api/plans/:id/leave` - Leave a plan (protected)

### Protected Routes

Protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### API Response Format

All API endpoints return responses in this consistent format:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description"
}
```

**Special Cases:**
- **Already Joined a Plan**: Returns `success: true` with `alreadyJoined: true` flag
- **Plan Full**: Returns `success: false` with `maxParticipants` and `currentParticipants` info

## Testing the API

### 1. Register a user
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Test@123"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Test@123"
  }'
```

Save the token from the response.

### 3. Create a plan
```bash
curl -X POST http://localhost:5000/api/plans \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{
    "title": "Coffee meetup",
    "description": "Let'\''s grab coffee!",
    "location": {
      "name": "Starbucks Downtown",
      "latitude": 51.5,
      "longitude": -0.09
    },
    "dateTime": {
      "date": "2026-03-25",
      "time": "14:00"
    },
    "tags": ["Casual", "Friends"],
    "maxParticipants": 5
  }'
```

### 4. Join a plan
```bash
curl -X POST http://localhost:5000/api/plans/<plan_id>/join \
  -H "Authorization: Bearer <your_token>"
```

**Response (Success - New Join):**
```json
{
  "success": true,
  "message": "Successfully joined the plan",
  "plan": {
    "_id": "...",
    "title": "Coffee meetup",
    "participants": [...]
  }
}
```

**Response (Success - Already Joined):**
```json
{
  "success": true,
  "alreadyJoined": true,
  "message": "You are already a participant in this plan",
  "plan": {
    "_id": "...",
    "title": "Coffee meetup",
    "participants": [...]
  }
}
```

**Response (Error - Plan Full):**
```json
{
  "success": false,
  "message": "This plan is full. Maximum participants reached.",
  "maxParticipants": 5,
  "currentParticipants": 5
}
```

## Troubleshooting

### MongoDB Connection Error
If you see "MongoDB connection error", make sure:
1. MongoDB is installed and running
2. The `MONGODB_URI` in `.env` is correct
3. You have proper permissions to access the database

### 500 Error on Join Plan
The join plan endpoint has been fixed with proper error logging. Check the server console for detailed error messages if issues persist.

### Port Already in Use
If port 5000 is already in use:
1. Change the `PORT` in `.env` to another port (e.g., 5001)
2. Or stop the process using port 5000:
   ```bash
   # Find the process
   lsof -i :5000
   # Kill it
   kill -9 <PID>
   ```

## Project Structure

```
Backend/
├── controllers/        # Request handlers
│   ├── authController.js
│   └── planController.js
├── middleware/        # Custom middleware
│   └── auth.js       # JWT authentication
├── models/           # Mongoose schemas
│   ├── User.js
│   └── Plan.js
├── routes/           # Route definitions
│   ├── auth.js
│   └── plans.js
├── index.js          # Main server file
├── seeder.js         # Database seeding
├── package.json      # Dependencies
├── .env              # Environment variables
└── .env.example      # Example env file
```

## Recent Fixes

### Join Plan Endpoint (Fixed)
- Fixed `populate()` issue causing 500 errors
- Added comprehensive error logging
- Improved error messages for debugging

### Auth Middleware
- Added detailed logging for token verification
- Better error messages for unauthorized access

## Development Notes

- The server uses nodemon in development mode for auto-reload
- MongoDB connection errors will log to console but won't crash the server
- Mock data is used as fallback when MongoDB is unavailable (for GET requests only)
- All passwords are hashed using bcrypt before storage
- JWT tokens expire based on your JWT library settings

## Security Notes

⚠️ **Important for Production:**
1. Change `JWT_SECRET` to a strong, random string
2. Use HTTPS in production
3. Set `NODE_ENV=production`
4. Use MongoDB Atlas or secure your MongoDB instance
5. Enable rate limiting
6. Add input validation/sanitization
7. Set proper CORS origins

## License

ISC
