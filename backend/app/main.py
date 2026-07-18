import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.core.database import engine, Base
from app.api.v1.router import api_router

# Automatically create tables in PostgreSQL on startup for local execution simplicity
try:
    Base.metadata.create_all(bind=engine)
    print("PostgreSQL Database Tables initialized successfully.")
except Exception as e:
    print(f"PostgreSQL Connection Error: {str(e)}")
    print("Ensure PostgreSQL is running locally and credentials match Settings.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI-powered Palmistry & Tarot Intelligence API",
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set CORS middleware parameters
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure local static/palms folders exist
os.makedirs(os.path.join("static", "palms"), exist_ok=True)

# Mount local static folder to serve palm images
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include API V1 routes
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def read_root():
    return {
        "status": "Healthy",
        "service": settings.PROJECT_NAME,
        "docs_url": "/docs"
    }
