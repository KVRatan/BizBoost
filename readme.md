# BizBoost

A full-stack platform connecting student founders, technical collaborators, and investors. Founders can pitch startup ideas, upload media/pitch decks, find teammates, and receive investment offers, while investors can browse deal flow and contact founders directly.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT Authentication, Multer (file uploads)

## Project Structure

```text
Biz Boost/
├── backend/
│   ├── middleware/       # Auth middleware (JWT)
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API routes (auth, projects, posts, users)
│   ├── uploads/          # Uploaded project media & documents
│   ├── index.js          # Express server entry point
│   └── package.json
└── frontend/
    ├── public/
    ├── src/
    │   ├── context/      # AuthContext
    │   ├── pages/        # Dashboard, ProjectDetails, Deal Flow, Feed, Profile, etc.
    │   ├── App.jsx       # Router & Navigation
    │   └── main.jsx
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend Setup

1. Navigate to the `backend` directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file in `backend/` with the following variables:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```

3. Start the backend server:
   ```bash
   # Development (with nodemon)
   npm run dev

   # Production
   npm start
   ```
   The server runs on `http://localhost:5000` by default.

### 2. Frontend Setup

1. Navigate to the `frontend` directory and install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Start the Vite development server:
   ```bash
   npm run dev
   ```

3. Other available frontend scripts:
   ```bash
   npm run build    # Build for production
   npm run lint     # Run ESLint
   npm run preview  # Preview production build
   ```

## Core Features

- **Role-Based Experience:** Supports Student Founders, Technical Collaborators, and Investors.
- **Project Pitching & Discovery:** Create startup pitches with funding goals, stages, and uploaded media/documents.
- **Investor Deal Flow:** Dedicated investor dashboard to review projects and submit investment offers.
- **Updates Feed & Teammate Finder:** Community updates feed and a teammate discovery page for founders.
- **Direct Founder Contact:** One-click Gmail compose integration on project pages and user profiles.