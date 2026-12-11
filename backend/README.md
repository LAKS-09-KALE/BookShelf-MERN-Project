# BookShelf – MERN Book Management System

A responsive personal library dashboard built with React, Vite, Express, MongoDB/Mongoose and JWT. Each account can manage only its own books.

## Requirements
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## 1. Start backend (VS Code terminal)
```powershell
cd backend
npm install
```
Check `.env` and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`. Never publish your real `.env` or JWT secret.
```powershell
npm run dev
```
API health check: `http://localhost:5000/api/health`

## 2. Add sample books
Open a second terminal:
```powershell
cd backend
npm run seed
```
Demo login: `demo@bookshelf.com` / `Demo@123`. The seed command creates this demo user and 10 sample books only if the demo account has no books yet. Change the demo password after first login.

## 3. Start frontend
Open another terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:5000`.

## 4. Postman testing
Import `backend/postman/BookShelf-API.postman_collection.json` into Postman. Start the backend first. Run **01 - Health Check**, then **Login** in the Authentication folder. The login test saves the JWT token automatically. Then run Get Current User and the CRUD requests in order. Add Book saves its ID automatically for Get, Update and Delete.

## API routes
| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/health` | No | API health |
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login and receive JWT |
| GET | `/api/auth/me` | Yes | Current profile |
| GET | `/api/books?search=&page=1&limit=100` | Yes | List, search and paginate own books |
| POST | `/api/books` | Yes | Add book |
| GET | `/api/books/:id` | Yes | Get one own book |
| PUT | `/api/books/:id` | Yes | Update own book |
| DELETE | `/api/books/:id` | Yes | Delete own book |

## Features
- Responsive BookShelf dashboard, mobile navigation and book-cover styling
- Register/login with JWT; password hashes are never returned in profile responses
- Add, view, edit and delete books
- Search by title, author, category or ISBN; pagination metadata from API
- Dashboard statistics for titles, copies and categories
- Per-user book isolation

## Notes
The project uses the backend's existing Book model fields: `title`, `author`, `isbn`, `category`, `quantity`, and `description`. The browser app requires the backend to be running. Sample records are inserted by the seed script, not hard-coded into the frontend.
