import httpx
import json
from typing import Optional, Dict, Any
import requests

from config import settings

class OllamaLLM:
    """Simple Ollama LLM implementation"""
    
    def __init__(self, model_name: str = "llama2", base_url: str = "http://localhost:11434"):
        self.model_name = model_name
        self.base_url = base_url
    
    def generate(self, prompt: str, **kwargs) -> str:
        """Call the Ollama API"""
        try:
            response = requests.post(
                f"{self.base_url}/api/generate",
                json={
                    "model": self.model_name,
                    "prompt": prompt,
                    "stream": False
                },
                timeout=60
            )
            response.raise_for_status()
            return response.json()["response"]
        except Exception as e:
            return f"Error calling Ollama: {str(e)}"

class OpenRouterLLM:
    """Simple OpenRouter LLM implementation"""
    
    def __init__(self, api_key: str, model_name: str = "openai/gpt-3.5-turbo"):
        self.api_key = api_key
        self.model_name = model_name
        self.base_url = "https://openrouter.ai/api/v1"
    
    def generate(self, prompt: str, **kwargs) -> str:
        """Call the OpenRouter API"""
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:8000",
                "X-Title": "AI Microservices"
            }
            
            response = requests.post(
                f"{self.base_url}/chat/completions",
                headers=headers,
                json={
                    "model": self.model_name,
                    "messages": [{"role": "user", "content": prompt}],
                    "max_tokens": 1000
                },
                timeout=60
            )
            response.raise_for_status()
            return response.json()["choices"][0]["message"]["content"]
        except Exception as e:
            return f"Error calling OpenRouter: {str(e)}"

class LLMService:
    """Service for managing different LLM providers"""
    
    def __init__(self):
        self.ollama_llm = None
        self.openrouter_llm = None
        self.openai_llm = None
        self._initialize_providers()
    
    def _initialize_providers(self):
        """Initialize available LLM providers"""
        # Initialize Ollama
        try:
            self.ollama_llm = OllamaLLM(
                model_name=settings.OLLAMA_MODEL,
                base_url=settings.OLLAMA_BASE_URL
            )
        except Exception as e:
            print(f"Failed to initialize Ollama: {e}")
        
        # Initialize OpenRouter
        if settings.OPENROUTER_API_KEY:
            try:
                self.openrouter_llm = OpenRouterLLM(
                    api_key=settings.OPENROUTER_API_KEY
                )
            except Exception as e:
                print(f"Failed to initialize OpenRouter: {e}")
        
        # Initialize OpenAI (simplified)
        if settings.OPENAI_API_KEY:
            try:
                # Simple OpenAI implementation
                self.openai_llm = "openai"  # Placeholder for now
            except Exception as e:
                print(f"Failed to initialize OpenAI: {e}")
    
    def get_llm(self, provider: str = "ollama"):
        """Get LLM instance based on provider"""
        if provider == "ollama" and self.ollama_llm:
            return self.ollama_llm
        elif provider == "openrouter" and self.openrouter_llm:
            return self.openrouter_llm
        elif provider == "openai" and self.openai_llm:
            return self.openai_llm
        else:
            # Fallback to available provider
            if self.ollama_llm:
                return self.ollama_llm
            elif self.openrouter_llm:
                return self.openrouter_llm
            elif self.openai_llm:
                return self.openai_llm
            else:
                raise Exception("No LLM provider available")
    
    def test_ollama_connection(self) -> bool:
        """Test if Ollama is running and accessible"""
        try:
            response = requests.get(f"{settings.OLLAMA_BASE_URL}/api/tags", timeout=5)
            return response.status_code == 200
        except:
            return False
    
    async def generate_text(self, prompt: str, provider: str = "ollama") -> str:
        """Generate text using specified provider"""
        try:
            llm = self.get_llm(provider)
            if hasattr(llm, 'generate'):
                return llm.generate(prompt)
            else:
                return llm(prompt)
        except Exception as e:
            raise Exception(f"Failed to generate text: {str(e)}")
    
    def get_available_providers(self) -> list:
        """Get list of available providers"""
        providers = []
        if self.ollama_llm and self.test_ollama_connection():
            providers.append("ollama")
        if self.openrouter_llm:
            providers.append("openrouter")
        if self.openai_llm:
            providers.append("openai")
        return providers