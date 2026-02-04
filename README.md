# Rating Management System

A comprehensive web application for managing store ratings with role-based access control.

## Tech Stack

### Backend
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** Zod

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Form Handling:** React Hook Form
- **Validation:** Zod
- **Routing:** React Router DOM

## Features

### User Roles

1. **System Administrator**
   - Dashboard with statistics (total users, stores, ratings)
   - Add new stores, normal users, and admin users
   - View and filter lists of users and stores
   - View detailed user information (including store ratings for store owners)
   - Apply filters on all listings (Name, Email, Address, Role)
   - Sort tables by various fields

2. **Normal User**
   - Sign up and login
   - View all registered stores
   - Search stores by Name and Address
   - Submit ratings (1-5) for stores
   - Modify submitted ratings
   - Update password
   - View overall rating and personal rating for each store

3. **Store Owner**
   - Login to platform
   - Dashboard showing:
     - List of users who rated their store
     - Average rating of their store
   - Update password

## Form Validations

- **Name:** 20-60 characters
- **Address:** Maximum 400 characters
- **Password:** 8-16 characters, must include:
  - At least one uppercase letter
  - At least one special character
- **Email:** Standard email validation

## Installation

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rating_management
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
```

4. Create PostgreSQL database:
```sql
CREATE DATABASE rating_management;
```

5. Start the backend server:
```bash
npm run dev
```

The backend will automatically create the necessary tables on first run.

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure API Base URL (optional):
   - Create a `.env` file in the frontend directory
   - Add the following:
   ```env
   # For development with Vite proxy (default), leave empty or use relative path
   VITE_API_BASE_URL=
   
   # For production or different backend, use full URL:
   # VITE_API_BASE_URL=http://localhost:5000
   ```
   - If left empty, it will use relative paths which work with Vite's proxy configuration

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Running Both Servers

From the root directory, you can run both servers concurrently:

```bash
npm install
npm run dev
```

This will start both backend (port 5000) and frontend (port 3000) servers.

## Project Structure

```
rating-management-system/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── auth.js
│   │   ├── ratings.js
│   │   ├── stores.js
│   │   ├── storeOwner.js
│   │   └── users.js
│   ├── utils/
│   │   └── validations.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `PUT /api/auth/password` - Update password (authenticated)
- `GET /api/auth/me` - Get current user (authenticated)

### Admin Routes (System Administrator only)
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/users` - Get all users with filters
- `POST /api/admin/users` - Create new user
- `GET /api/admin/users/:id` - Get user details
- `GET /api/admin/stores` - Get all stores with filters
- `POST /api/admin/stores` - Create new store

### Store Routes (Authenticated)
- `GET /api/stores` - Get all stores (with search and sort)
- `GET /api/stores/:id` - Get store details

### Rating Routes (Authenticated)
- `POST /api/ratings/:storeId` - Submit or update rating
- `GET /api/ratings/:storeId` - Get user's rating for a store

### Store Owner Routes (Store Owner only)
- `GET /api/store-owner/dashboard` - Get store owner dashboard

## Database Schema

### Users Table
- id (Primary Key)
- name (VARCHAR 60)
- email (VARCHAR 255, Unique)
- password (VARCHAR 255, Hashed)
- address (VARCHAR 400)
- role (VARCHAR 20): 'normal_user', 'store_owner', 'system_administrator'
- created_at, updated_at

### Stores Table
- id (Primary Key)
- name (VARCHAR 255)
- email (VARCHAR 255, Unique)
- address (VARCHAR 400)
- owner_id (Foreign Key to Users)
- created_at, updated_at

### Ratings Table
- id (Primary Key)
- user_id (Foreign Key to Users)
- store_id (Foreign Key to Stores)
- rating (INTEGER, 1-5)
- created_at, updated_at
- Unique constraint on (user_id, store_id)

## Development Notes

- All tables support sorting (ascending/descending) for key fields
- Best practices followed for both frontend and backend
- Database schema follows normalization principles
- JWT tokens are used for authentication
- Password hashing using bcryptjs
- Form validations on both client and server side

## License

ISC
