# Jay Street Food — Backend API

REST API server for the **Jay Street Food** web application, a Sri Lankan restaurant menu and admin management system. Built with Node.js, Express, and MongoDB.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express 5 |
| Database | MongoDB + Mongoose 9 |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcryptjs |
| File Uploads | Multer |
| Environment Config | dotenv |
| Dev Server | nodemon |

---

## Project Structure

```
server/
├── controllers/
│   ├── adminController.js     # Category & menu item CRUD logic
│   └── authController.js      # Register, login, seed-admin, profile
├── middleware/
│   ├── authMiddleware.js      # JWT protect + role-based authorise
│   └── uploadMiddleware.js    # Multer config for image uploads
├── models/
│   ├── Category.js            # Menu category schema
│   ├── MenuItem.js            # Menu item schema (linked to Category)
│   └── User.js                # User schema (admin / customer roles)
├── routes/
│   ├── adminRoutes.js         # Protected admin routes
│   └── authRoutes.js          # Public + private auth routes
├── uploads/                   # Stored menu item images (gitignored)
├── utils/
│   └── generateToken.js       # JWT signing helper
├── .env                       # Environment variables (gitignored)
├── .gitignore
├── package.json
└── server.js                  # App entry point
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- A running MongoDB instance (local or Atlas)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env
# then fill in the values (see Environment Variables below)

# 3. Start the development server
npx nodemon server.js
```

The server will start on `http://localhost:5000` by default.

---

## Environment Variables

Create a `.env` file in the `server/` root with the following keys:

```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/jay-street-food
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
PORT=5000
```

| Variable | Description |
|---|---|
| `MONGO_URI` | Full MongoDB connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `JWT_EXPIRES_IN` | Token expiry duration (default `7d`) |
| `PORT` | Port the server listens on (default `5000`) |

---

## API Reference

### Base URL

```
http://localhost:5000/api
```

---

### Auth Routes — `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new customer account |
| `POST` | `/auth/login` | Public | Login and receive a JWT |
| `GET` | `/auth/me` | Private | Get the currently logged-in user's profile |
| `POST` | `/auth/create-admin` | Admin only | Create a new admin account |
| `POST` | `/auth/seed-admin` | Public* | Seed the first admin — auto-disables once an admin exists |

> **Note on `/seed-admin`:** This endpoint is only useful on a fresh database. Once any admin user exists in the database, it returns `403 Forbidden` permanently.

#### Register — `POST /api/auth/register`

```json
// Request body
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

// Response 201
{
  "token": "<jwt>",
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "customer" }
}
```

> Public registration always assigns the `customer` role. The `role` field in the request body is ignored if set to `"admin"`.

#### Login — `POST /api/auth/login`

```json
// Request body
{
  "email": "john@example.com",
  "password": "password123"
}

// Response 200
{
  "token": "<jwt>",
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "customer" }
}
```

---

### Public Menu Routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/categories` | Public | Get all active categories |
| `GET` | `/menu` | Public | Get all available menu items (with category name populated) |

These routes are used by the customer-facing menu page and require no authentication.

---

### Admin Routes — `/api/admin`

All admin routes require a valid JWT from an `admin`-role user, passed as a `Bearer` token in the `Authorization` header.

```
Authorization: Bearer <your_jwt_token>
```

#### Categories

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/admin/categories` | Create a new category |
| `GET` | `/admin/categories` | Get all active categories |

**Create Category — `POST /api/admin/categories`**

```json
// Request body
{
  "name": "Kottu",
  "description": "Sri Lankan shredded roti stir-fry dishes"
}

// Response 201
{
  "_id": "...",
  "name": "Kottu",
  "slug": "kottu",
  "description": "Sri Lankan shredded roti stir-fry dishes",
  "isActive": true,
  "createdAt": "...",
  "updatedAt": "..."
}
```

#### Menu Items

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/admin/menu` | Create a new menu item (with image upload) |
| `GET` | `/admin/menu` | Get all menu items (including unavailable ones) |

**Create Menu Item — `POST /api/admin/menu`**

Requires `multipart/form-data` (not JSON) because it includes an image file.

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | Yes | Name of the dish |
| `category` | ObjectId | Yes | The `_id` of an existing category |
| `price` | number | Yes | Price of the item |
| `description` | string | Yes | Short description of the dish |
| `image` | file | Yes | Image file (JPEG, JPG, PNG, or WEBP — max 5 MB) |

```json
// Response 201
{
  "_id": "...",
  "name": "Chicken Kottu",
  "category": "...",
  "price": 14.99,
  "description": "Classic kottu with tender chicken pieces",
  "imageUrl": "/uploads/menuitem-1717430400000.jpg",
  "isAvailable": true,
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

## Data Models

### User

| Field | Type | Notes |
|---|---|---|
| `name` | String | Max 60 chars |
| `email` | String | Unique, lowercase |
| `password` | String | Hashed with bcrypt (12 rounds), never returned in queries |
| `role` | String | `"admin"` or `"customer"` — defaults to `"customer"` |
| `isActive` | Boolean | Inactive users cannot log in |
| `phone` | String | Optional, reserved for future use |
| `address` | String | Optional, reserved for future use |

### Category

| Field | Type | Notes |
|---|---|---|
| `name` | String | Unique, max 50 chars |
| `slug` | String | Auto-generated from `name` (URL-friendly) |
| `description` | String | Max 200 chars |
| `isActive` | Boolean | Inactive categories are hidden from the public menu |

### MenuItem

| Field | Type | Notes |
|---|---|---|
| `name` | String | Max 100 chars |
| `category` | ObjectId | References `Category` |
| `price` | Number | Must be ≥ 0 |
| `description` | String | Max 500 chars |
| `imageUrl` | String | Path to the uploaded image, e.g. `/uploads/menuitem-xxx.jpg` |
| `isAvailable` | Boolean | Unavailable items are hidden from the public menu |

---

## Authentication & Authorization

The API uses **JWT Bearer token** authentication.

- **`protect` middleware** — verifies the token from the `Authorization: Bearer <token>` header and attaches the user object to `req.user`.
- **`authorise(...roles)` middleware** — checks that `req.user.role` is in the allowed list. Returns `403` if not.

Example of a protected admin-only route:

```js
router.post('/create-admin', protect, authorise('admin'), createAdmin);
```

---

## Image Uploads

Uploaded images are handled by **Multer** and stored in the `uploads/` directory on the server.

- Allowed formats: JPEG, JPG, PNG, WEBP
- Maximum file size: **5 MB**
- Files are served as static assets via `GET /uploads/<filename>`
- Filenames are auto-generated as `menuitem-<timestamp>.<ext>` to avoid collisions

The `uploads/` folder is excluded from version control via `.gitignore`.

---

## Error Handling

All endpoints return a consistent error shape:

```json
{
  "message": "A human-readable error description."
}
```

Common HTTP status codes used:

| Code | Meaning |
|---|---|
| `200` | OK |
| `201` | Created |
| `400` | Bad Request (validation, duplicate, missing fields) |
| `401` | Unauthorised (missing/invalid/expired token) |
| `403` | Forbidden (valid token but insufficient role) |
| `500` | Internal Server Error |
