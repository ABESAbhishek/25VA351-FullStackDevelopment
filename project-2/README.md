# Full Stack Development Workshop

This repository contains independent lab exercises. Run each backend from its own folder; do not start multiple servers that use the same port at the same time.

## Requirements

- Node.js 20.19+ (recommended for the current Vite toolchain)
- npm
- MongoDB Atlas or a local MongoDB instance for database-backed labs

## Lab 3 and Lab 5 — Node HTTP server

```bash
cd "backend/lab3&5"
npm start
```

The server listens on port 3000 by default.

Routes:
- `GET /msg` — reads `file.txt` beside the server file.
- `GET /sis` — returns the sample student object.
- `POST /create` — creates an in-memory user. JSON body: `{"id":1,"name":"Aarav","age":20}`.
- `GET /user` — lists users created since the server started.

## Lab 6 — Express user API

```bash
cd backend/lab6
cp .env.example .env
npm install
npm start
```

The server listens on port 3002 by default. MongoDB is optional for the user CRUD and signup/login routes. Set `MONGODB_URI` in `.env` to enable the `/test-db` routes.

Routes:
- `GET /` — health check.
- `GET /users`, `GET /user/:id` — list and retrieve users.
- `POST /users` or `POST /user` — create a user; signup accepts name, email, and password.
- `POST /login` — sign in with email and password.
- `PUT /users/:id` or `PUT /user/:id` — update a user.
- `DELETE /users/:id` or `DELETE /user/:id` — delete a user.
- `GET /test-db`, `POST /test-db` — MongoDB demo routes (require `MONGODB_URI`).

User records for the CRUD exercise are held in memory and reset when the server restarts. This is a workshop demo, not production authentication.

## Lab 7 — Employee API

```bash
cd backend/lab7
cp .env.example .env
npm install
npm start
```

Set a valid MongoDB connection string in `.env`. This lab requires MongoDB and uses port 3003 by default.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend API tester and signup page target the Lab 6 API at `http://localhost:3002`.

## PeopleOS employee management project

Start the MongoDB-backed backend:

```bash
cd "project 2/backend"
cp .env.example .env
npm install
npm start
```

Then, in a second terminal:

```bash
cd "project 2/frontend"
npm install
npm run dev
```

PeopleOS expects the backend at `http://localhost:3000`. Configure `MONGODB_URI` before starting the backend.

## Environment file safety

Never commit your real `.env` file or database credentials. Use the checked-in `.env.example` files as templates.
