from fastapi import APIRouter, HTTPException
from models.schemas import SummarizationRequest, SummarizationResponse
from services.llm_service import LLMService

router = APIRouter(prefix="/api/v1", tags=["summarization"])

# Initialize services
llm_service = LLMService()

@router.post("/summarize", response_model=SummarizationResponse)
async def summarize_text(request: SummarizationRequest):
    """
    Summarize the provided text using the specified LLM provider
    """
    try:
        # Construct prompt for summarization
        prompt = f"""
        Please provide a concise summary of the following text. 
        The summary should be approximately {request.max_length} words or less.
        Focus on the main points and key information.
        
        Text to summarize:
        {request.text}
        
        Summary:
        """
        
        # Generate summary using the specified provider
        summary = await llm_service.generate_text(prompt, request.provider.value)
        
        # Clean up the summary (remove any prefix text)
        if "Summary:" in summary:
            summary = summary.split("Summary:")[-1].strip()
        
        return SummarizationResponse(
            summary=summary,
            original_length=len(request.text.split()),
            summary_length=len(summary.split()),
            provider_used=request.provider.value
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summarization failed: {str(e)}")

@router.get("/summarize/providers")
async def get_available_providers():
    """
    Get list of available LLM providers for summarization
    """
    try:
        providers = llm_service.get_available_providers()
        return {
            "available_providers": providers,
            "default_provider": "ollama" if "ollama" in providers else providers[0] if providers else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get providers: {str(e)}")

@router.post("/summarize/batch")
async def summarize_batch(texts: list[str], max_length: int = 150, provider: str = "ollama"):
    """
    Summarize multiple texts in batch
    """
    try:
        results = []
        for i, text in enumerate(texts):
            request = SummarizationRequest(
                text=text, 
                max_length=max_length, 
                provider=provider
            )
            result = await summarize_text(request)
            results.append({
                "index": i,
                "summary": result.summary,
                "original_length": result.original_length,
                "summary_length": result.summary_length
            })
        
        return {
            "batch_results": results,
            "total_processed": len(results),
            "provider_used": provider
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch summarization failed: {str(e)}")