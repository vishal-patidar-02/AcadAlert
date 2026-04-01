import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.upload import router as upload_router

app = FastAPI(title="AcadAlert ML Backend")

# Dynamic CORS for Production
allowed_origins = [
    "http://localhost:3000",
    os.getenv("FRONTEND_URL", ""), 
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin for origin in allowed_origins if origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(upload_router)
