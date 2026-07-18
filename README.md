# Palmistry & Tarot Intelligence Platform 🔮✨

An advanced, AI-powered web platform that analyzes palm images and tarot card selections to generate personalized, high-fidelity spiritual insights.

## Project Overview

The **Palmistry & Tarot Intelligence Platform** bridges ancient divination practices with modern artificial intelligence. By leveraging computer vision and natural language processing, the application processes users' palm images and selected tarot cards to generate unique, synthesized readings. It features a robust backend for user management, role-based access control (RBAC), and PDF report generation.

---

## 🌟 Features

- **JWT Authentication & RBAC**: Secure user registration and login with distinctly routed dashboards for Users and Administrators.
- **Computer Vision Integration**: Uses OpenCV and MediaPipe to detect and analyze hand landmarks from uploaded palm images.
- **AI-Powered Synthesis**: Integrates with OpenAI's API to intelligently synthesize palmistry traits and tarot draws into a cohesive narrative.
- **Interactive UI**: A responsive, cosmic-themed React interface utilizing Framer Motion for flippable tarot cards and fluid micro-interactions.
- **PDF Generation**: Automatically generates downloadable PDF reports of the readings, supporting multi-language fonts (English, Telugu).
- **Admin Dashboard**: Comprehensive administrative views for analytics and user management.

---

## 💻 Tech Stack

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Data Fetching**: Axios

### Backend
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Migrations**: Alembic
- **AI/ML**: OpenCV, MediaPipe, OpenAI API
- **PDF Generation**: ReportLab

---

## 🏗 Project Architecture

The application follows a standard Client-Server architecture:
1. **Client (React)**: Handles state, animations, and secure routing. Communicates via RESTful APIs.
2. **Gateway (FastAPI)**: Manages authentication, validates requests, and connects to the database.
3. **ML Pipeline**: An asynchronous pipeline within FastAPI that processes images (OpenCV), extracts features (MediaPipe), and queries LLMs (OpenAI).
4. **Database (PostgreSQL)**: Persistently stores user profiles, encrypted credentials, and historical readings.

---

## 📂 Folder Structure

```text
palmistry-and-tarot-intelligence-platform/
├── backend/
│   ├── alembic/              # Database migration scripts
│   ├── app/
│   │   ├── api/              # API Endpoints (v1)
│   │   ├── core/             # Security, Config, and PDF services
│   │   ├── ml/               # OpenCV, MediaPipe, and NLP chains
│   │   ├── models/           # SQLAlchemy DB Models
│   │   └── schemas/          # Pydantic validation schemas
│   ├── requirements.txt      # Python dependencies
│   └── main.py               # FastAPI entry point
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── contexts/         # React Context (Auth, Theme)
│   │   ├── pages/            # Page-level components
│   │   └── utils/            # Axios and helper utilities
│   ├── package.json          # Node dependencies
│   └── vite.config.js        # Vite configuration
├── docker-compose.yml        # Multi-container orchestration
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- PostgreSQL (v14+)
- Docker & Docker Compose (Optional, for containerized execution)

### 1. Environment Variables

Create a `.env` file in the `backend/` directory using the provided `.env.example`:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/palm_tarot_db
SECRET_KEY=your_super_secret_jwt_key
OPENAI_API_KEY=your_openai_api_key
```

### 2. Database Setup

Ensure PostgreSQL is running and the database `palm_tarot_db` is created.

Navigate to the `backend/` directory and run migrations:
```bash
cd backend
alembic upgrade head
```

---

## 🚀 Running the Application Locally

### Backend (FastAPI)

1. Create a virtual environment and install dependencies:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   pip install -r requirements.txt
   ```
2. Start the server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The API will be available at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.*

### Frontend (React)

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
   *The client will be available at `http://localhost:3000`.*

### Running via Docker (Alternative)

If you prefer using Docker, you can spin up the entire stack:
```bash
docker compose up --build
```

---

## 📡 Core API Endpoints

- **`POST /api/v1/auth/register`**: Register a new user.
- **`POST /api/v1/auth/login`**: Authenticate and receive a JWT.
- **`POST /api/v1/palm/upload`**: Upload a palm image for MediaPipe analysis.
- **`POST /api/v1/readings/generate`**: Generate an AI reading based on palm features and tarot draws.
- **`GET /api/v1/readings/{id}/pdf`**: Download the reading as a generated PDF.

---

## 📸 Screenshots

*(Replace placeholders with actual screenshots)*

| Dashboard | Tarot Selection |
| :---: | :---: |
| ![Dashboard Placeholder](https://via.placeholder.com/400x250?text=Dashboard+View) | ![Tarot Placeholder](https://via.placeholder.com/400x250?text=Interactive+Tarot+Cards) |

| Palm Analysis | PDF Report |
| :---: | :---: |
| ![Palm Placeholder](https://via.placeholder.com/400x250?text=Computer+Vision+Analysis) | ![PDF Placeholder](https://via.placeholder.com/400x250?text=Generated+PDF+Report) |

---

## 🔮 Future Improvements

- **Real-time Camera Feed**: Integrate webcam support to scan palms directly in the browser.
- **Multi-language UI**: Expand the frontend localization to support more languages natively.
- **Social Sharing**: Allow users to share their generated cosmic insights on social media.
- **Advanced Tarot Spreads**: Introduce complex spreads (e.g., Celtic Cross) alongside the standard 3-card draw.

---

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.
