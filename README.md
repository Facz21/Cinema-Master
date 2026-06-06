# Cinema Master SPA 🎬

A modern Single Page Application (SPA) for cinema management, built with Vanilla JavaScript and Tailwind CSS.

## 📖 Description
Cinema Master is a platform that allows users to browse movie billboards, book tickets for specific screenings, and manage their reservations. It also features a comprehensive Admin Panel for managing the cinema's schedule, rooms, and viewing all bookings.

## 🛠️ Technologies Used
- **JavaScript (ES6+)**: Core logic and DOM manipulation.
- **Vite**: Modern frontend build tool.
- **Tailwind CSS**: Styling and responsive design.
- **JSON Server**: Simulated REST API for data persistence.
- **HTML5**: Semantic structure.

## 🚀 Installation

1. **Clone the repository** (or navigate to the project folder).
2. **Install dependencies**:
   ```bash
   cd client
   npm install
   ```

## 🏃 Running the project

You need to run both the frontend and the mock API.

1. **Iniciar la API (json-server)**:
   ```bash
   cd api/db
   npm run api
   ```
   *La API correrá en `http://localhost:3000`*

2. **Start the Frontend (Vite)**:
   ```bash
   npm run dev
   ```
   *The app will be available on the port shown in your terminal (usually `http://localhost:5173`)*

## 👥 Test Users

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `password123` |
| Regular User | `jdoe` | `password123` |
| Regular User | `asmith` | `password123` |

## 🏗️ Project Structure
```text
client/
├── src/
│   ├── apiService.js    # Fetch functions for backend communication
│   ├── authService.js   # Session and role management
│   ├── main.js          # Entry point and routing logic
│   ├── components/      # Reusable UI elements (Header, Toast)
│   └── pages/           # Dynamic views (Home, Login, Admin, Reservations)
api/
└── db/
    └── database.json    # JSON database for the simulated API
```

## 🔐 Role Permissions

### Admin
- Create, Edit, and Delete movie screenings (functions).
- View all reservations in the system.
- Cancel or Activate screenings.
- View global occupancy statistics.

### User
- Browse the current movie billboard.
- Book tickets for active screenings.
- View personal reservations.
- Cancel personal reservations (if the function hasn't started).

## 💡 Technical Decisions
- **Simplified Architecture**: The code is structured using clean, modular functions to be easily readable for developers in training.
- **Hash-based Routing**: Used `#` for routing to ensure deep-linking works without complex server configuration.
- **Local Storage Persistence**: Session data is kept in `localStorage` to maintain login state after page refresh.
- **Optimistic UI Updates**: The app refreshes or re-renders components immediately after successful API operations.
