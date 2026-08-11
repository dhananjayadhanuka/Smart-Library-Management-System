# Smart Library Management System

A web-based library management system with separate admin and student portals, built with React, Firebase, and an AI-powered library assistant.

## Features

- **Student ID-based login** for students, with a separate admin login
- **Admin portal** — manage books, members, view dashboard stats and reports
- **Student portal** — browse and search the catalog, view borrowed books, get AI-powered recommendations and book summaries
- **AI Library Assistant** — chat-based assistant that helps students find books, understand library policies, and get book summaries
- **Firebase-backed** — authentication and Firestore for data storage, with security rules included

## Tech Stack

- React 19 + TypeScript + Vite
- Express server (API routes + serving the app)
- Firebase / Firebase Admin (Auth + Firestore)
- Tailwind CSS + Radix UI components
- Gemini API for AI chat, recommendations, and summaries

## Prerequisites

- Node.js
- A Firebase project (Auth + Firestore enabled)
- A Gemini API key

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in the values:
   ```bash
   cp .env.example .env.local
   ```
   - `GEMINI_API_KEY` — your Gemini API key, used by the server for AI chat, recommendations, and summaries
   - `APP_URL` — the URL where the app is hosted (used for self-referential links)

3. **Configure Firebase**

   Add your Firebase project's web config to `src/lib/firebase.ts` (or via environment variables, depending on how you've set it up), and deploy the included `firestore.rules` to your project.

4. **Run the app locally**
   ```bash
   npm run dev
   ```
   The app runs at `http://localhost:3000`.

## Build & Deploy

```bash
npm run build   # builds the client and bundles the server
npm start       # runs the production server
```

## Project Structure

```
src/
  lib/            # Firebase config and auth helpers
  pages/
    admin/        # Admin dashboard, books, members, reports, settings
    student/      # Student dashboard, search, books, AI assistant
server.ts         # Express server + AI API routes (/api/ai/*)
firestore.rules   # Firestore security rules
```