# Role-Based Access Control (RBAC) System

A backend API demonstrating role-based access control — three user roles (Admin, Manager, Employee) with different permissions on a shared resource, enforced via JWT authentication and custom middleware.

## What it does

Users sign up and log in to receive a JWT token containing their role. Every protected route checks this token before allowing an action:

| Action | Admin | Manager | Employee |
|---|---|---|---|
| View resources | ✅ | ✅ | ✅ |
| Create resource | ✅ | ✅ | ❌ |
| Edit resource | ✅ | ✅ | ❌ |
| Delete resource | ✅ | ❌ | ❌ |

## How it works

1. **Signup**: Password is hashed with bcrypt before storage — never stored in plain text
2. **Login**: Verifies the hashed password, then issues a JWT containing the user's ID and role
3. **Middleware (`verifyToken`)**: Checks every protected request has a valid, non-expired token
4. **Middleware (`requireRole`)**: A reusable middleware factory — takes a list of allowed roles and blocks the request with a 403 if the user's role isn't in that list
5. **Routes**: Each CRUD operation on `/resources` specifies exactly which roles can perform it, by chaining `verifyToken` and `requireRole(...)` before the route handler

## Tech stack

- Node.js, Express
- MongoDB (via Mongoose) — hosted on MongoDB Atlas
- bcryptjs — password hashing
- jsonwebtoken (JWT) — session tokens

## Setup

```bash
git clone https://github.com/samarthp11/rbac-system.git
cd rbac-system
npm install
```

Create a `.env` file:
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=any_random_secret_string

## Usage

Start the server:
```bash
node server.js
```

Example requests:

**Signup:**
```bash
curl -X POST http://localhost:3000/signup -H "Content-Type: application/json" -d '{"username": "alice", "password": "pass123", "role": "Manager"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"username": "alice", "password": "pass123"}'
```

**Access a protected route** (using the token from login):
```bash
curl -X GET http://localhost:3000/resources -H "Authorization: Bearer YOUR_TOKEN"
```

## Testing

Verified all permission combinations manually via curl:
- Employees can view but are blocked (403) from creating, editing, or deleting
- Managers can view, create, and edit, but are blocked from deleting
- Admins have full access to all operations

## Future improvements

- Add input validation (e.g., using Joi or express-validator)
- Add automated tests (Jest/Supertest) instead of manual curl testing
- Add refresh tokens for longer sessions without re-login
- Build a simple frontend to interact with the API visually