# PeerSync — Intelligent Peer Learning Partner Matching Platform

> **Tagline:** *Learn from each other. Grow together.*

---

## Project Title
**PeerSync** — Intelligent Peer Learning Partner Matching Platform

## Chosen Vertical
**Campus** (Higher Education / College & University Students)

---

## Problem Identified
College students frequently struggle to find reliable, well-matched study partners when tackling difficult coursework. While one student may excel in programming (e.g., Python) and struggle with Mathematics, another student on campus may excel in Mathematics and need help with Python. Existing student networking platforms focus on general socializing or broad interest groups rather than identifying **reciprocal academic complementarity**, leaving mutually beneficial learning partnerships undiscovered.

---

## Target Audience
- Undergraduate and postgraduate college/university students across departments and semesters.
- Students seeking structured, mutually beneficial academic support (both online and offline/on-campus).
- Peer learners who want to reinforce their own mastery by teaching subjects they know well while receiving help in areas where they struggle.

---

## Proposed Solution
**PeerSync** is a full-stack web-based SaaS platform that connects college students through an **intelligent reciprocal skill-based matching engine**. Instead of matching students solely by shared interests or random discovery, PeerSync evaluates complementary strengths and weaknesses alongside availability, learning goals, and common subjects to compute transparent, database-driven compatibility scores with clear explanations for every recommendation. Once matched, students can send/accept connection requests and collaborate in real time via gated Socket.IO chat.

---

## Approach and Logic

### 1. End-to-End Application Workflow
1. **Landing & Onboarding:** Student visits the PeerSync landing page and registers or logs in via JWT-secured authentication.
2. **Academic Profile Setup:** Student enters academic metadata (name, email, college, course, department, semester, academic info, and learning goals).
3. **Skill & Availability Assessment:** Student specifies subjects they can teach, subjects they are strong in, subjects they need help with, academic proficiency level, preferred days/time slots, and online/offline study mode.
4. **Intelligent Matching:** The backend queries persisted student records (`profiles`, `skills`, `availability`) and runs the weighted reciprocal compatibility algorithm in real time—no random scores or hardcoded recommendations.
5. **Transparent Recommendations:** Students review ranked matches showing exact compatibility percentages and human-readable reasons for the match.
6. **Connection Lifecycle:** Students send connection requests; recipients accept or reject them. Duplicate requests are prevented, and accepted pairs are added to each other's connected partners list.
7. **Gated Real-Time Collaboration:** Only mutually accepted connections can open and exchange messages in the Socket.IO real-time chat.

### 2. Matching Decision-Making & Scoring Rules
PeerSync computes a deterministic compatibility score (0–100%) between Student A and Student B using four weighted factors:

| Factor | Weight | Decision Logic |
| :--- | :---: | :--- |
| **Mutual Skill Compatibility** | **50%** | Evaluates **both directions** of learning benefit: (A can teach what B needs help with) **+** (B can teach what A needs help with). Highest weight is given to bidirectional complementarity over one-way matches. |
| **Availability Overlap** | **25%** | Compares preferred study days, time slots, and online/offline study mode compatibility (`online`, `offline`, or `hybrid`). |
| **Learning Goal Compatibility** | **15%** | Measures alignment between the two students' academic/learning goals (e.g., exam prep, project building, concept mastery). |
| **Common Subjects** | **10%** | Rewards shared academic subjects/course context that foster collaborative study sessions. |

### 3. Underlying System Rules & Security
- **Database-Driven Integrity:** All compatibility scores, recommendations, connection states, and chat histories come strictly from MongoDB via Mongoose `ObjectId` references.
- **Duplicate Request Prevention:** A student cannot send duplicate pending/accepted requests to the same partner or connect with themselves.
- **Authorization & Chat Gating:** Protected REST routes and Socket.IO rooms verify JWT tokens; messaging is strictly enforced only between users with an `accepted` connection record.
- **Zero Secret Exposure:** Passwords are hashed (`bcryptjs`), JWT secrets and MongoDB Atlas credentials live exclusively in environment variables, and sensitive fields are stripped from API responses.

---

## Technology Stack

### Frontend
- **React.js** (UI library)
- **Vite** (Build tool & dev server)
- **Tailwind CSS** (Utility-first styling with a clean purple/indigo & white SaaS theme)
- **React Router DOM**, **Axios**, **Socket.IO Client**

### Backend
- **Node.js** & **Express.js** (REST API server)
- **JWT (JSON Web Tokens)** & **bcryptjs** (Authentication & password hashing)
- **Socket.IO** (Real-time bidirectional messaging)

### Database
- **MongoDB Atlas** (Cloud NoSQL database)
- **Mongoose** (ODM schemas & `ObjectId` relationships across `users`, `profiles`, `skills`, `availability`, `connectionRequests`, and `messages`)

---

## Development Modules Roadmap

| Module | Name | Scope |
| :---: | :--- | :--- |
| **Module 0** | Project Setup & Architecture | Repository layout, config files, MongoDB connection, Express/Socket.IO & Vite/Tailwind scaffolding |
| **Module A** | Student Authentication | `users` schema, registration, login, password hashing, JWT middleware, Auth UI & Protected Routes |
| **Module B** | Student Profile | `profiles` schema, academic details CRUD, learning goals, Profile Setup UI |
| **Module C** | Skill & Availability Assessment | `skills` & `availability` schemas, teaching/help subjects, proficiency, slots & study mode UI |
| **Module D** | Intelligent Peer Matching | Reciprocal 50/25/15/10 scoring engine, match reason generator, Matches UI cards |
| **Module E** | Connection Requests | `connectionRequests` schema, send/accept/reject workflow, duplicate prevention, Connections UI |
| **Module F** | Real-Time Chat | `messages` schema, Socket.IO events, accepted-connection gating, Chat UI with timestamps |
| **Module G** | Student Dashboard & Polish | Aggregated dashboard summary, responsive SaaS polish, loading/empty/error states, two-account E2E verification |

---

## How It Works (Main Features & Usage)
- **Student Authentication:** Secure registration and login backed by hashed passwords and JWT tokens protecting all application routes.
- **Student Profile:** Stores academic identity (college, course, department, semester) and learning objectives.
- **Skill Assessment:** Captures teachable subjects, strong subjects, subjects needing help, proficiency level, weekly availability, and online/offline preference.
- **Intelligent Peer Matching:** Computes real compatibility scores with transparent match reasons.
- **Connection Requests:** Manages outgoing/incoming requests (`pending`, `accepted`, `rejected`) and displays active learning partners.
- **Real-Time Chat:** Instant messaging with timestamps between accepted learning partners over Socket.IO.
- **Student Dashboard:** Central workspace displaying profile summary, top partner recommendations with scores, incoming/sent requests, connected partners, and recent conversations.

---

## Deployment Instructions (Running Locally)

### Prerequisites
- Node.js (v18+ recommended) and npm
- A MongoDB Atlas cluster (or local MongoDB instance)

### 1. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in `backend/` based on `backend/.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
Start the backend server:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```
Create a `.env` file in `frontend/` based on `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```
Start the frontend dev server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Assumptions and Limitations
- **Campus Scope:** Designed primarily for college students sharing standardized or recognizable subject names; matching accuracy improves when students select or enter consistent subject tags.
- **Self-Reported Proficiency:** Academic strengths and help-needed areas rely on honest student self-assessment rather than verified transcript grades.
- **Connectivity:** Real-time chat requires an active WebSocket connection and mutually accepted connection status.
- **Scheduling:** Availability overlap uses structured day/time-slot preferences rather than live external calendar (Google/Outlook) syncing in the initial release.

---

## Live Application Link
- **Status:** *In Development (Module-by-Module)* — Live deployment URL will be added here upon hosting Frontend (e.g., Vercel) and Backend (e.g., Render/Railway).
