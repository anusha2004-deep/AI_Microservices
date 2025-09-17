from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from typing import List, Optional
import aiofiles
from models.schemas import QARequest, QAResponse, DocumentUploadResponse
from services.llm_service import LLMService
from services.document_service import DocumentService

router = APIRouter(prefix="/api/v1", tags=["qa"])

# Initialize services
llm_service = LLMService()
document_service = DocumentService()

@router.post("/upload-document", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """
    Upload a document for Q&A processing
    Supports PDF, DOCX, and TXT files
    """
    try:
        # Validate file type
        allowed_extensions = ['.pdf', '.docx', '.txt']
        file_extension = '.' + file.filename.split('.')[-1].lower()
        
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"Unsupported file type. Allowed: {', '.join(allowed_extensions)}"
            )
        
        # Save uploaded file
        doc_id = await document_service.save_uploaded_file(file, file.filename)
        
        # Process document for Q&A
        processing_success = await document_service.process_document(doc_id)
        
        if not processing_success:
            doc_info = document_service.get_document_info(doc_id)
            error_msg = doc_info.get("error", "Unknown processing error")
            raise HTTPException(status_code=500, detail=f"Document processing failed: {error_msg}")
        
        doc_info = document_service.get_document_info(doc_id)
        
        return DocumentUploadResponse(
            document_id=doc_id,
            filename=file.filename,
            file_size=doc_info["file_size"],
            status="processed",
            message=f"Document processed successfully. Text length: {doc_info.get('text_length', 0)} characters."
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@router.post("/qa", response_model=QAResponse)
async def ask_question(request: QARequest):
    """
    Ask a question with optional context or document search
    """
    try:
        context_text = ""
        sources = []
        
        # If document IDs are provided, search in those documents
        if request.document_ids:
            search_results = document_service.search_documents(
                request.question, 
                request.document_ids, 
                top_k=3
            )
            
            context_text = "\n\n".join([result["content"] for result in search_results])
            sources = [f"{result['filename']} (ID: {result['document_id']})" for result in search_results]
        
        # Use provided context if available
        elif request.context:
            context_text = request.context
        
        # Construct prompt for Q&A
        if context_text:
            prompt = f"""
            Based on the following context, please answer the question as accurately and comprehensively as possible.
            If the answer cannot be found in the context, please say so clearly.
            
            Context:
            {context_text}
            
            Question: {request.question}
            
            Answer:
            """
        else:
            prompt = f"""
            Please answer the following question based on your knowledge:
            
            Question: {request.question}
            
            Answer:
            """
        
        # Generate answer using the specified provider
        answer = await llm_service.generate_text(prompt, request.provider.value)
        
        # Clean up the answer (remove any prefix text)
        if "Answer:" in answer:
            answer = answer.split("Answer:")[-1].strip()
        
        # Simple confidence scoring based on context availability
        confidence = 0.9 if context_text else 0.7
        
        return QAResponse(
            question=request.question,
            answer=answer,
            sources=sources if sources else None,
            confidence=confidence,
            provider_used=request.provider.value
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Q&A failed: {str(e)}")

@router.get("/documents")
async def list_documents():
    """
    List all uploaded and processed documents
    """
    try:
        documents = document_service.list_documents()
        return {
            "documents": documents,
            "total_count": len(documents)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list documents: {str(e)}")

@router.get("/documents/{doc_id}")
async def get_document_info(doc_id: str):
    """
    Get information about a specific document
    """
    try:
        doc_info = document_service.get_document_info(doc_id)
        if not doc_info:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return doc_info
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get document info: {str(e)}")

@router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str):
    """
    Delete a document and its associated data
    """
    try:
        success = document_service.delete_document(doc_id)
        if not success:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return {"message": "Document deleted successfully", "document_id": doc_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete document: {str(e)}")

@router.post("/qa/batch")
async def ask_questions_batch(
    questions: List[str], 
    document_ids: Optional[List[str]] = None,
    provider: str = "gemini"
):
    """
    Ask multiple questions in batch
    """
    try:
        results = []
        for i, question in enumerate(questions):
            request = QARequest(
                question=question,
                document_ids=document_ids,
                provider=provider
            )
            result = await ask_question(request)
            results.append({
                "index": i,
                "question": result.question,
                "answer": result.answer,
                "sources": result.sources,
                "confidence": result.confidence
            })
        
        return {
            "batch_results": results,
            "total_processed": len(results),
            "provider_used": provider
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch Q&A failed: {str(e)}")