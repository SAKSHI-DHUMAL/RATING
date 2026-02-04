# Quick Setup Guide

## Prerequisites
- Node.js (v16+) installed
- PostgreSQL (v12+) installed and running
- npm or yarn package manager

## Step-by-Step Setup

### 1. Install Root Dependencies
```bash
npm install
```

### 2. Setup Backend

#### 2.1 Install Backend Dependencies
```bash
cd backend
npm install
```

#### 2.2 Configure Database
1. Create a PostgreSQL database:
```sql
CREATE DATABASE rating_management;
```

2. Update `backend/.env` file with your database credentials:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rating_management
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
```

#### 2.3 Start Backend Server
```bash
npm run dev
```

The backend will automatically create all necessary tables on first run.

### 3. Setup Frontend

#### 3.1 Install Frontend Dependencies
Open a new terminal:
```bash
cd frontend
npm install
```

#### 3.2 Configure API Base URL (Optional)
Create a `.env` file in the frontend directory:
```env
# For development with Vite proxy (default), leave empty
VITE_API_BASE_URL=

# For production or different backend, use full URL:
# VITE_API_BASE_URL=http://localhost:5000
# VITE_API_BASE_URL=https://api.yourdomain.com
```

**Note:** If you leave `VITE_API_BASE_URL` empty, the app will use relative paths which work with Vite's proxy configuration (recommended for development).

#### 3.3 Start Frontend Server
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### 4. Running Both Servers (Alternative)

From the root directory:
```bash
npm run dev
```

This runs both backend and frontend concurrently.

## Creating Your First Admin User

Since the system requires an admin user to manage the platform, you'll need to create one manually in the database or use a database tool:

```sql
-- First, create a user with a hashed password
-- You can use an online bcrypt generator or create a simple script
-- Example password hash for "Admin123!" (use a proper bcrypt hash in production)

INSERT INTO users (name, email, password, role) 
VALUES (
  'System Administrator',
  'admin@example.com',
  '$2a$10$YourHashedPasswordHere', -- Replace with actual bcrypt hash
  'system_administrator'
);
```

**Or** use a Node.js script to create the admin user:

```javascript
// create-admin.js
import bcrypt from 'bcryptjs';
import { pool } from './backend/config/database.js';

const createAdmin = async () => {
  const name = 'System Administrator';
  const email = 'admin@example.com';
  const password = 'Admin123!'; // Change this!
  const hashedPassword = await bcrypt.hash(password, 10);
  
  await pool.query(
    'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)',
    [name, email, hashedPassword, 'system_administrator']
  );
  
  console.log('Admin user created!');
  process.exit(0);
};

createAdmin();
```

Run it with: `node create-admin.js`

## Default Login Credentials

After creating the admin user:
- **Email:** admin@example.com (or whatever you set)
- **Password:** Admin123! (or whatever you set)

## Testing the Application

1. **As Normal User:**
   - Go to `/signup` to create a new account
   - Login and browse stores
   - Submit ratings for stores

2. **As Admin:**
   - Login with admin credentials
   - Access dashboard at `/admin/dashboard`
   - Create stores and users
   - View and filter all data

3. **As Store Owner:**
   - Admin can create a store owner user
   - Store owner can login and view their dashboard
   - Dashboard shows ratings and users who rated

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check database credentials in `.env`
- Verify database exists

### Port Already in Use
- Backend uses port 5000
- Frontend uses port 3000
- Change ports in respective config files if needed

### CORS Errors
- Ensure backend is running before frontend
- Check that backend CORS is configured correctly

### Authentication Issues
- Clear browser localStorage
- Check JWT_SECRET in backend `.env`
- Verify token is being sent in requests

## Next Steps

- Review the main README.md for detailed documentation
- Explore the API endpoints
- Customize the UI with Tailwind CSS
- Add additional features as needed
