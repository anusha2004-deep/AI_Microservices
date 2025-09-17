from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import os
from typing import List, Optional
import aiofiles
import shutil
from pathlib import Path

from config import settings
from services.llm_service import LLMService
from services.document_service import DocumentService
from api import summarization, qa, learning

# Create FastAPI app
app = FastAPI(
    title="AI Microservices API",
    description="Modular AI microservices using LangChain for text summarization, Q&A, and learning path suggestions",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001", 
        "http://localhost:3002",
        "http://localhost:3003",
        "http://localhost:3004",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3002",
        "http://127.0.0.1:3003",
        "http://127.0.0.1:3004",
        "http://localhost:5173",  # Vite default port
        "http://127.0.0.1:5173",  # Vite default port
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Initialize services
llm_service = LLMService()
document_service = DocumentService()

# Include API routers
app.include_router(summarization.router)
app.include_router(qa.router)
app.include_router(learning.router)

# Create upload directory
os.makedirs(settings.UPLOAD_FOLDER, exist_ok=True)

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "AI Microservices API",
        "version": "1.0.0",
        "description": "Modular AI services using LangChain for text summarization, Q&A, and learning paths",
        "endpoints": {
            "summarization": "/api/v1/summarize",
            "qa": "/api/v1/qa",
            "learning_path": "/api/v1/learning-path",
            "document_upload": "/api/v1/upload-document",
            "documents": "/api/v1/documents",
            "health": "/health"
        },
        "available_providers": llm_service.get_available_providers(),
        "documentation": "/docs"
    }

@app.options("/api/v1/{path:path}")
async def handle_options():
    """Handle CORS preflight requests"""
    return {"message": "OK"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy", 
        "service": "AI Microservices API",
        "available_providers": llm_service.get_available_providers(),
        "ollama_connection": llm_service.test_ollama_connection()
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.APP_HOST,
        port=settings.APP_PORT,
        reload=settings.DEBUG
    )