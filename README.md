# User Management System (MERN + PostgreSQL + Prisma + RBAC)

A complete User Management System built with MERN stack, PostgreSQL, Prisma ORM, and Role-Based Access Control (RBAC).

## Project Overview

This project implements a secure user management system with:
- JWT-based authentication
- Role-Based Access Control (RBAC)
- Permission-based route protection
- Admin-level user and role management
- Clean backend architecture with Express.js
- Modern React frontend with protected routes

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma** - ORM for database management
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **React Router** - Routing
- **Axios** - HTTP client
- **TailwindCSS** - Styling
- **Vite** - Build tool

## Database Schema

### Entities
- **User**: id (UUID), name, email (unique), password, createdAt, updatedAt
- **Role**: id (UUID), name (unique)
- **Permission**: id (UUID), name (unique)

### Relationships
- **UserRole** (Many-to-Many): Users ↔ Roles
- **RolePermission** (Many-to-Many): Roles ↔ Permissions

**Key Design Principle**: Users inherit permissions through their assigned roles. Users do not have direct permissions.

## Roles & Permissions

### Default Roles
- **ADMIN**: Full access to all features
- **MANAGER**: Dashboard view, user view/create/update
- **EDITOR**: User view and update
- **VIEWER**: User view only

### Permissions
- `DASHBOARD_VIEW` - Access to dashboard
- `USER_VIEW` - View users list
- `USER_CREATE` - Create new users
- `USER_UPDATE` - Update existing users
- `USER_DELETE` - Delete users
- `ROLE_VIEW` - View roles and permissions
- `ROLE_ASSIGN` - Assign roles to users and permissions to roles

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Users (Permission-based)
- `GET /api/users` - List all users (requires `USER_VIEW`)
- `POST /api/users` - Create user (requires `USER_CREATE`)
- `PUT /api/users/:id` - Update user (requires `USER_UPDATE`)
- `DELETE /api/users/:id` - Delete user (requires `USER_DELETE`)

### Roles & Permissions (Admin)
- `GET /api/roles` - List all roles (requires `ROLE_VIEW`)
- `POST /api/roles` - Create role (requires `ROLE_ASSIGN`)
- `POST /api/roles/:roleId/permissions` - Assign permissions to role (requires `ROLE_ASSIGN`)
- `POST /api/roles/:roleId/users/:userId` - Assign role to user (requires `ROLE_ASSIGN`)
- `GET /api/roles/permissions` - List all permissions

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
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

3. Create a `.env` file in the `backend` directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/ums_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
```

**Important**: Replace `user`, `password`, and `localhost:5432` with your PostgreSQL credentials.

4. Generate Prisma Client:
```bash
npm run prisma:generate
```

5. Run database migrations:
```bash
npm run prisma:migrate
```

6. Seed the database (creates default roles, permissions, and admin user):
```bash
npm run prisma:seed
```

**Default Admin Credentials:**
- Email: `admin@example.com`
- Password: `admin123`

7. Start the backend server:
```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Project Structure

```
ums/
├── backend/
│   ├── middleware/
│   │   └── auth.js          # Authentication & permission middleware
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── users.js         # User management routes
│   │   └── roles.js         # Role management routes
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.js          # Seed script
│   ├── server.js            # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── UserList.jsx
│   │   │   └── RoleManagement.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
└── README.md
```

## Assumptions & Design Decisions

1. **JWT Token Expiration**: Set to 7 days. Can be adjusted in `backend/routes/auth.js`

2. **Password Hashing**: Using bcryptjs with 10 salt rounds

3. **CORS**: Enabled for all origins in development. Should be restricted in production

4. **Error Handling**: Basic error handling implemented. Production should include more comprehensive error logging and monitoring

5. **Frontend Routing**: All routes except `/login` and `/register` are protected. Dashboard requires `DASHBOARD_VIEW` permission

6. **Role Assignment**: Users can have multiple roles, and permissions are aggregated from all assigned roles

7. **Permission Checks**: Both frontend (UI visibility) and backend (API access) enforce permissions

8. **Database**: Uses UUID for all primary keys for better scalability and security

9. **Soft Delete**: Not implemented. Users are permanently deleted. Can be added as an enhancement

10. **Audit Logs**: Not implemented. Can be added as an enhancement

## Usage

1. Start both backend and frontend servers
2. Navigate to `http://localhost:3000`
3. Register a new account or login with admin credentials
4. Admin users can:
   - View and manage all users
   - Create and assign roles
   - Assign permissions to roles
   - Assign roles to users

## Development

### Backend Commands
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:seed` - Seed database
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

### Frontend Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Security Notes

1. **JWT Secret**: Change the JWT_SECRET in production to a strong, random string
2. **Database Credentials**: Never commit `.env` files to version control
3. **Password Policy**: Consider implementing password strength requirements
4. **Rate Limiting**: Consider adding rate limiting for authentication endpoints
5. **HTTPS**: Always use HTTPS in production
6. **CORS**: Restrict CORS origins in production

## Future Enhancements

- Soft delete for users
- Audit logs for user actions
- Password reset functionality
- Email verification
- Two-factor authentication
- User profile management
- Advanced filtering and search for users
- Pagination for large datasets

## License

ISC
