# Team2ate 🤝

> AI-powered student matching platform for hackathons and team formation

Team2ate helps students find their perfect teammates using AI-driven compatibility matching. Built with the MERN stack and powered by Google Gemini AI.

## ✨ Features

- **AI-Powered Matching** — Smart compatibility algorithm using Google Gemini to match students based on skills, domains, and personality
- **Real-Time Chat** — Socket.IO powered instant messaging between connected users
- **Connection System** — Instagram-style follow/connect system with request management
- **Project Hub** — Post hackathon ideas, browse projects, and apply to join teams
- **Dynamic Dashboard** — Personalized stats, connection previews, and activity feed
- **Onboarding Wizard** — Multi-step profile setup capturing skills, domains, college info, and personality

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion |
| **Backend** | Node.js, Express.js, Socket.IO |
| **Database** | MongoDB (Mongoose ODM) |
| **AI** | Google Gemini API |
| **Auth** | JWT (JSON Web Tokens) |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/tanshuu8/team2ate.git
   cd team2ate
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your actual values
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Run Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

5. **Open** `http://localhost:5173` in your browser

## 📁 Project Structure

```
team2ate/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── services/        # AI & matching services
│   ├── seed/            # Database seed scripts
│   ├── socket.js        # Socket.IO configuration
│   └── server.js        # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # React Context providers
│   │   ├── pages/       # Page components
│   │   └── styles/      # Global styles
│   └── index.html
└── README.md
```

## 🔒 Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `PORT` | Server port (default: 5000) |
| `JWT_SECRET` | Secret key for JWT signing |
| `GEMINI_API_KEY` | Google Gemini API key |

## 📄 License

MIT

---

Built with ❤️ by [tanshuu8](https://github.com/tanshuu8)
