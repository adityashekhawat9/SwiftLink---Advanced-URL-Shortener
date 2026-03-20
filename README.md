# SwiftLink - Advanced URL Shortener

SwiftLink is a production-grade URL shortening application built with the MERN stack (MongoDB, Express, React, Node.js) and deeply integrated with Redis for high-performance caching and rate limiting. It features robust background analytics processing, giving insights into clicks by region, device, and timeline.

---

## 🌟 Features

- **Blazing Fast Redirects**: By leveraging **Redis**, active links bypass the database layer and resolve quickly in memory.
- **Rate Limiting**: Integrated `express-rate-limit` using a Redis store, capping URL creation strictly to 10 requests per minute from a single IP to deter abuse.
- **Comprehensive Analytics**: Behind the scenes, the backend captures `IP` to intelligently map locations via `geoip-lite`, alongside capturing browser details natively tracking all metrics to a detailed analytics route.
- **Premium Dashboard**: A modern frontend powered by **React**, **Vite**, and **TailwindCSS 4**, offering an aesthetic dark-mode layout with data visualization charts fueled by `Recharts`.
- **Link Expiry**: Fully supports date-based URL expiration models, auto-cleaning or returning 410 (Gone) on invalid queries.

## 🛠 Tech Stack

**Backend**
- Node.js & Express.js
- MongoDB & Mongoose
- Redis (via `ioredis`)
- Nanoid (Code shortening)
- Winston (Logging)
- GeoIP-lite (Location tracking)

**Frontend**
- React & Vite 
- TailwindCSS v4
- React Router DOM
- Recharts (Analytics Data Visualization)
- Lucide React (Iconography)

---

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed on your machine:
- Node.js (v18+)
- Local or Cloud instances of **MongoDB** and **Redis**.
> **Note**: A `docker-compose.yml` file has been provided in the root directory. If you have Docker installed, you can spin up MongoDB and Redis simply by running `docker compose up -d`.

### 1. Backend Setup

1. Open your terminal and change into the backend directory:
   ```bash
   cd backend
   ```
2. Install the necessary NPM packages:
   ```bash
   npm install
   ```
3. Establish your environment variables. A default `.env` is provided:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/url-shortener
   REDIS_URL=redis://127.0.0.1:6379
   NODE_ENV=development
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup

1. Change into the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development UI:
   ```bash
   npm run dev
   ```

The application will now successfully respond primarily at `http://localhost:5173`.

---

## 🚏 Interacting with the API

The backend core runs under `http://localhost:5000`. Direct API interactions operate natively:

### `POST /api/shorten`
Generates a new short URL.
- **Body**: `{ "originalUrl": "https://example.com/long-page-xyz", "expiresAt": "2026-10-12T00:00:00Z" }`
- **Rate Limit**: 10 requests / 1 Minute
  
### `GET /:code`
Executes the caching intercept and redirects the user to their destination. Employs background click telemetry.

### `GET /api/:code/analytics`
Fetches a detailed payload encompassing region tracking and temporal charts for clicks attributed to the provided short code identifier.

### `DELETE /api/:code`
Safely purges the tracking identifier from both Redis caches and MongoDB indexing.
