# webdev-server

Express.js HTTP server for the CS5610 Kambaz application.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Install and start MongoDB locally, then import the five JSON seed files from `Kambaz/Database` into a database named `kambaz`. Create these collections: `users`, `courses`, `modules`, `assignments`, and `enrollments`.

3. Copy `.env.example` to `.env` and set the local MongoDB connection string:

   ```env
   SERVER_ENV=development
   CLIENT_URL=http://localhost:3000
   SERVER_URL=http://localhost:4000
   DATABASE_CONNECTION_STRING=mongodb://127.0.0.1:27017/kambaz
   SESSION_SECRET=replace-this-with-a-long-random-secret
   ```

4. Start the server:

   ```bash
   npm run dev
   ```

The server listens on port 4000. The Next.js client runs separately on port 3000.

## Useful endpoints

- `GET /` — welcome message
- `GET /hello` — hello response
- `GET /lab5/welcome` — Lab 5 welcome response
- `GET /api/courses` — all Kambaz courses
- `GET /api/courses/RS101/modules` — modules for a course
- `GET /api/courses/RS101/assignments` — assignments for a course
- `GET /api/users` — users (administrator session required)

## Render deployment

Create a separate Render web service for Chapter 6 so the Chapter 5 service remains unchanged.

Set these environment variables on the new service:

- `DATABASE_CONNECTION_STRING` — MongoDB Atlas connection string ending in `/kambaz`
- `CLIENT_URL` — deployed Chapter 6 Vercel origin, without a trailing slash
- `SERVER_URL` — new Render hostname without `https://`
- `SERVER_ENV=production`
- `SESSION_SECRET` — a long, private random phrase

Use `npm install` as the build command and `npm start` as the start command. Do not commit `.env` or expose database credentials.
