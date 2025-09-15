import os
import uuid
from pathlib import Path
from typing import List, Optional, Dict, Any
import aiofiles

import PyPDF2
import docx
import json

from config import settings

class DocumentService:
    """Service for handling document operations"""
    
    def __init__(self):
        self.documents_db = {}  # In-memory storage for document metadata
        self.text_storage = {}  # Store processed text for each document
    
    async def save_uploaded_file(self, file, filename: str) -> str:
        """Save uploaded file and return document ID"""
        # Generate unique document ID
        doc_id = str(uuid.uuid4())
        
        # Create file path
        file_path = Path(settings.UPLOAD_FOLDER) / f"{doc_id}_{filename}"
        
        # Save file
        async with aiofiles.open(file_path, 'wb') as buffer:
            content = await file.read()
            await buffer.write(content)
        
        # Store document metadata
        self.documents_db[doc_id] = {
            "id": doc_id,
            "filename": filename,
            "file_path": str(file_path),
            "file_size": len(content),
            "status": "uploaded"
        }
        
        return doc_id
    
    def extract_text_from_file(self, file_path: str) -> str:
        """Extract text from various file formats"""
        file_extension = Path(file_path).suffix.lower()
        
        try:
            if file_extension == '.pdf':
                return self._extract_from_pdf(file_path)
            elif file_extension == '.docx':
                return self._extract_from_docx(file_path)
            elif file_extension == '.txt':
                return self._extract_from_txt(file_path)
            else:
                raise ValueError(f"Unsupported file format: {file_extension}")
        except Exception as e:
            raise Exception(f"Failed to extract text: {str(e)}")
    
    def _extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file"""
        text = ""
        with open(file_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        return text
    
    def _extract_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file"""
        doc = docx.Document(file_path)
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        return text
    
    def _extract_from_txt(self, file_path: str) -> str:
        """Extract text from TXT file"""
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read()
    
    async def process_document(self, doc_id: str) -> bool:
        """Process document for Q&A by extracting text"""
        try:
            if doc_id not in self.documents_db:
                raise ValueError(f"Document {doc_id} not found")
            
            doc_info = self.documents_db[doc_id]
            
            # Extract text
            text = self.extract_text_from_file(doc_info["file_path"])
            
            # Store text for simple search
            self.text_storage[doc_id] = text
            
            # Update document status
            self.documents_db[doc_id]["status"] = "processed"
            self.documents_db[doc_id]["text_length"] = len(text)
            
            return True
            
        except Exception as e:
            self.documents_db[doc_id]["status"] = "error"
            self.documents_db[doc_id]["error"] = str(e)
            return False
    
    def search_documents(self, query: str, doc_ids: Optional[List[str]] = None, top_k: int = 3) -> List[Dict]:
        """Search for relevant document chunks using simple text search"""
        results = []
        
        # If no specific documents specified, search all processed documents
        if not doc_ids:
            doc_ids = [doc_id for doc_id, info in self.documents_db.items() 
                      if info.get("status") == "processed"]
        
        for doc_id in doc_ids:
            if doc_id in self.text_storage:
                full_text = self.text_storage[doc_id]
                
                # Simple text search - find paragraphs containing query terms
                query_words = query.lower().split()
                paragraphs = full_text.split('\n\n')
                
                relevant_chunks = []
                for para in paragraphs:
                    if any(word in para.lower() for word in query_words):
                        relevant_chunks.append(para.strip())
                
                # Take top chunks (limit by top_k)
                for chunk in relevant_chunks[:top_k]:
                    if chunk:  # Skip empty chunks
                        results.append({
                            "document_id": doc_id,
                            "content": chunk,
                            "filename": self.documents_db[doc_id]["filename"]
                        })
        
        return results
    
    def get_document_info(self, doc_id: str) -> Optional[Dict]:
        """Get document information"""
        return self.documents_db.get(doc_id)
    
    def list_documents(self) -> List[Dict]:
        """List all documents"""
        return list(self.documents_db.values())
    
    def delete_document(self, doc_id: str) -> bool:
        """Delete document and its associated data"""
        try:
            if doc_id in self.documents_db:
                # Delete file
                file_path = self.documents_db[doc_id]["file_path"]
                if os.path.exists(file_path):
                    os.remove(file_path)
                
                # Remove from databases
                del self.documents_db[doc_id]
                if doc_id in self.text_storage:
                    del self.text_storage[doc_id]
                
                return True
            return False
        except Exception:
            return False