# SynapseTask: Full-Stack Task Management Workspace

SynapseTask is a production-ready, highly collaborative SaaS-style Task Management application similar to Trello and Asana. It is built using a modern full-stack architecture featuring a React + Vite + TypeScript frontend styled with Tailwind CSS v4, and a Node.js + Express + MongoDB backend featuring real-time WebSockets synchronization via Socket.io.

---

## Key Features

1. **Secure Authentication & Roles**:
   - Register accounts and specify workspace permissions (`User` vs `Admin`).
   - Secure login with state persistence via stateless JSON Web Tokens (JWT).
   - Protect dashboard routes and block regular users from deleting critical tasks.
   - Stateless JWT-based password recovery logs reset codes directly to the server terminal.

2. **Workspace Tasks Board (Kanban & List views)**:
   - Move tasks across columns using fluid drag-and-drop actions powered by `@hello-pangea/dnd`.
   - Toggle instantly between a Trello-style Kanban board and an Asana-style status-grouped List view.
   - Perform full search, filter by priority level or status, and sort by due dates or creation times.
   - Form modals supporting due dates, descriptions, priority levels, and member assignment fields.

3. **Analytics Dashboard**:
   - Dynamic cards showing Total, Completed, In-Progress, and Overdue tasks.
   - Automated color-coded chart models displaying task distributions (powered by `recharts`).
   - Timeline log tracking recent adjustments and workspace creations.

4. **Real-Time Synchronizations & Alerts**:
   - Real-time updates push creations, deletions, and updates to other screens instantly.
   - Live in-app notification bell indicating new task assignments or completions.

5. **Interface Personalization**:
   - Responsive sidebar drawer collapsible for tablet and mobile devices.
   - Core styling system featuring responsive layout containers and premium glassmorphism accents.
   - High-contrast Dark/Light mode selector synced with browser local storage.

---

## Directory Structure

```text
Task Management/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Controller logic (Auth, Tasks, Dashboard)
│   │   ├── middleware/      # JWT validation and role authorizations
│   │   ├── models/          # Mongoose database models (User, Task)
│   │   ├── routes/          # API Route mappings
│   │   └── server.js        # Express & Socket.io server entry
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/      # UI components (KanbanBoard, Sidebar, Navbar)
│   │   ├── pages/           # Pages (Landing, Dashboard, Tasks, Profile)
│   │   ├── store/           # Zustand stores (useAuthStore, useTaskStore, etc.)
│   │   ├── utils/           # Central API Axios fetch client
│   │   ├── App.tsx          # App Router configuration
│   │   ├── index.css        # Tailwind v4 configuration and glass styles
│   │   └── main.tsx         # Mounting root
│   ├── .env
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md
```

---

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) installed and running locally, or a MongoDB Atlas connection string.

---

### Step 1: Configure & Start the Backend

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your `.env` configuration file (a default one is already set up for you):
   ```bash
   # Create from template if needed
   cp .env.example .env
   ```
   Ensure the variables are set correctly:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/task-manager
   JWT_SECRET=supersecretkeyforjwt_123456!
   FRONTEND_URL=http://localhost:5173
   ```

4. Start the server in development mode (using nodemon):
   ```bash
   npm run dev
   ```
   *The console should print `MongoDB Connected: <host>` and `Server running on port 5000`.*

---

### Step 2: Configure & Start the Frontend

1. Open a new terminal window and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```

3. Create the `.env` configuration file:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

4. Start the Vite React developer server:
   ```bash
   npm run dev
   ```
   *The client will start running locally at `http://localhost:5173`.*

---

## Testing Real-Time Actions & Notifications

To verify the real-time WebSocket capabilities:
1. Open the application in two different browsers (or one standard tab and one incognito tab).
2. Register/Login as two different users (e.g. User A and User B).
3. Under the **Tasks Board**, create a task and assign it to the other user.
4. You will see:
   - The task card instantly slide onto the other browser window.
   - The notification bell on the assignee's navbar count up, popping a live assignment alert.
5. Drag a card between columns on one window. The card status slides synchronously on the other window without manual refreshes!

---

## API Endpoints Reference

### Authentication Routing (`/api/auth`)
- `POST /register` - Register a user (Name, Email, Password, Role).
- `POST /login` - Login, returns profile details + signed JWT.
- `POST /logout` - Clear sessions.
- `POST /forgot-password` - Request a password reset. Prints recovery link to server console.
- `POST /reset-password` - Update password using the console-generated token.
- `GET /profile` - Retrieve profile details (Protected).
- `PUT /profile` - Update user details/passwords (Protected).
- `GET /users` - Retrieve lists of workspace members (Protected).

### Tasks Routing (`/api/tasks`)
- `GET /` - Retrieve tasks, supports queries: `search`, `status`, `priority`, `sortBy`, `order` (Protected).
- `GET /:id` - Retrieve full task details (Protected).
- `POST /` - Create a task. Broadcasts `task:created` on Socket (Protected).
- `PUT /:id` - Update task details. Broadcasts `task:updated` (Protected).
- `DELETE /:id` - Delete a task. Broadcasts `task:deleted` (Protected).

### Dashboard Routing (`/api/dashboard`)
- `GET /stats` - Aggregated charts and activity timeline statistics (Protected).
