# Life Admin AI ⚡

> Your AI-powered personal chaos manager. Automatically extract, organize, and prioritize tasks from your digital life.

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite 6, Zustand, React Query, React Router 7 |
| **Backend** | Python 3.12, FastAPI, Pydantic v2 |
| **Database** | PostgreSQL (Supabase) |
| **AI** | Google Gemini 2.0 Flash |
| **Auth** | Supabase Auth (Google OAuth) |
| **Storage** | Supabase Storage |
| **Hosting** | Netlify (frontend), GCP Cloud Run (backend) |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.12+
- Supabase account (free)
- Gemini API key

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your keys
uvicorn app.main:app --reload
```

## 📁 Project Structure
```
├── frontend/          # React + Vite
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API client layer
│   │   ├── store/       # Zustand state stores
│   │   ├── styles/      # Design system CSS
│   │   └── utils/       # Helpers
│   └── ...
├── backend/           # Python FastAPI
│   ├── app/
│   │   ├── api/        # Route handlers
│   │   ├── core/       # Auth, security
│   │   ├── db/         # Database client
│   │   ├── models/     # Pydantic schemas
│   │   └── services/   # Business logic + AI
│   └── ...
└── README.md
```

## ✨ Features

- 🔐 Google OAuth authentication
- 📊 Real-time task dashboard with AI insights
- 📝 Task management with categories & priority scoring
- 📄 Document upload with AI metadata extraction
- 🤖 Gemini AI-powered task extraction from text
- 🔔 Smart notification system
- 🎨 Premium dark theme with glassmorphism UI

## 📜 License

Private project.
