import httpx
import json
from typing import Optional, Dict, Any
import requests
import logging
import os

from config import settings

# Set up logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

class OllamaLLM:
    """Simple Ollama LLM implementation"""
    
    def __init__(self, model_name: str = "llama2", base_url: str = "http://localhost:11434"):
        self.model_name = model_name
        self.base_url = base_url
        logger.info(f"Initializing OllamaLLM with model: {model_name} at {base_url}")
    
    def generate(self, prompt: str, **kwargs) -> str:
        """Call the Ollama API"""
        try:
            logger.info(f"Calling Ollama API with model: {self.model_name}")
            logger.debug(f"Prompt: {prompt}")
            
            url = f"{self.base_url}/api/generate"
            payload = {
                "model": self.model_name,
                "prompt": prompt,
                "stream": False
            }
            
            logger.debug(f"Request URL: {url}")
            logger.debug(f"Request payload: {payload}")
            
            response = requests.post(
                url,
                json=payload,
                timeout=60
            )
            
            logger.debug(f"Response status code: {response.status_code}")
            logger.debug(f"Response headers: {response.headers}")
            
            if response.status_code != 200:
                logger.error(f"Ollama API returned status code {response.status_code}")
                logger.error(f"Response content: {response.text}")
                return f"Error calling Ollama: HTTP {response.status_code} - {response.text}"
            
            response.raise_for_status()
            result = response.json()
            logger.debug(f"Response JSON: {result}")
            
            if "response" in result:
                return result["response"]
            else:
                logger.error(f"Unexpected response format: {result}")
                return f"Error calling Ollama: Unexpected response format - {result}"
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Request exception: {str(e)}")
            # Check if it's a memory error and provide a fallback response
            error_msg = str(e)
            if "memory" in error_msg.lower() or "500" in error_msg:
                return "This is a fallback summary because the LLM service is currently unavailable due to memory constraints. Please try again later or use a different provider."
            return f"Error calling Ollama: {str(e)}"
        except Exception as e:
            logger.error(f"Unexpected exception: {str(e)}")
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

class GeminiLLM:
    """Google Gemini LLM implementation"""
    
    def __init__(self, api_key: str, model_name: str = "gemini-1.5-flash"):
        self.api_key = api_key
        self.model_name = model_name
        self.base_url = "https://generativelanguage.googleapis.com/v1"
        
        # Log initialization for debugging
        logger.info(f"Initializing GeminiLLM with model: {model_name}")
        logger.info(f"API Key present: {bool(api_key)}")
        if not api_key:
            logger.error("Gemini API key is missing!")
    
    def generate(self, prompt: str, **kwargs) -> str:
        """Call the Google Gemini API"""
        try:
            logger.info(f"Calling Gemini API with model: {self.model_name}")
            logger.debug(f"Prompt: {prompt}")
            
            # Check if API key is present
            if not self.api_key:
                logger.error("Gemini API key is missing!")
                return "Error: Gemini API key is not configured. Please check your .env file."
            
            url = f"{self.base_url}/models/{self.model_name}:generateContent?key={self.api_key}"
            
            headers = {
                "Content-Type": "application/json"
            }
            
            payload = {
                "contents": [{
                    "parts": [{
                        "text": prompt
                    }]
                }],
                "generationConfig": {
                    "temperature": 0.7,
                    "maxOutputTokens": 800,
                    "topP": 0.8,
                    "topK": 40
                }
            }
            
            logger.debug(f"Request URL: {url}")
            logger.debug(f"Request headers: {headers}")
            logger.debug(f"Request payload: {payload}")
            
            response = requests.post(
                url,
                headers=headers,
                json=payload,
                timeout=60
            )
            
            logger.debug(f"Response status code: {response.status_code}")
            logger.debug(f"Response headers: {response.headers}")
            
            if response.status_code != 200:
                logger.error(f"Gemini API returned status code {response.status_code}")
                logger.error(f"Response content: {response.text}")
                return f"Error calling Gemini: HTTP {response.status_code} - {response.text}"
            
            response.raise_for_status()
            result = response.json()
            logger.debug(f"Response JSON: {result}")
            
            if "candidates" in result and len(result["candidates"]) > 0:
                candidate = result["candidates"][0]
                if "content" in candidate and "parts" in candidate["content"]:
                    return candidate["content"]["parts"][0]["text"]
            
            logger.error(f"Unexpected response format: {result}")
            return f"Error calling Gemini: Unexpected response format - {result}"
                
        except Exception as e:
            logger.error(f"Error calling Gemini: {str(e)}")
            return f"Error calling Gemini: {str(e)}"

class LLMService:
    """Service for managing different LLM providers"""
    
    def __init__(self):
        self.ollama_llm = None
        self.openrouter_llm = None
        self.openai_llm = None
        self.gemini_llm = None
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
                self.openai_llm = None  # Disabled due to issues
            except Exception as e:
                print(f"Failed to initialize OpenAI: {e}")
        
        # Initialize Gemini
        logger.info("Attempting to initialize Gemini provider")
        logger.info(f"Gemini API key from settings: {bool(settings.GEMINI_API_KEY)}")
        if settings.GEMINI_API_KEY:
            try:
                self.gemini_llm = GeminiLLM(
                    api_key=settings.GEMINI_API_KEY
                )
                logger.info("Gemini provider initialized successfully")
            except Exception as e:
                logger.error(f"Failed to initialize Gemini: {e}")
                print(f"Failed to initialize Gemini: {e}")
        else:
            logger.warning("Gemini API key not found in settings")
    
    def get_llm(self, provider: str = "ollama"):
        """Get LLM instance based on provider"""
        logger.info(f"Getting LLM for provider: {provider}")
        if provider == "ollama" and self.ollama_llm:
            logger.info("Returning Ollama LLM")
            return self.ollama_llm
        elif provider == "openrouter" and self.openrouter_llm:
            logger.info("Returning OpenRouter LLM")
            return self.openrouter_llm
        elif provider == "openai" and self.openai_llm:
            logger.info("Returning OpenAI LLM")
            return self.openai_llm
        elif provider == "gemini" and self.gemini_llm:
            logger.info("Returning Gemini LLM")
            return self.gemini_llm
        else:
            # Fallback to available provider
            if self.gemini_llm:
                logger.info("Falling back to Gemini LLM")
                return self.gemini_llm
            elif self.ollama_llm:
                logger.info("Falling back to Ollama LLM")
                return self.ollama_llm
            elif self.openrouter_llm:
                logger.info("Falling back to OpenRouter LLM")
                return self.openrouter_llm
            elif self.openai_llm:
                logger.info("Falling back to OpenAI LLM")
                return self.openai_llm
            else:
                logger.error("No LLM provider available")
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
            logger.info(f"Generating text with provider: {provider}")
            llm = self.get_llm(provider)
            if hasattr(llm, 'generate'):
                return llm.generate(prompt)
            else:
                return llm(prompt)
        except Exception as e:
            logger.error(f"Failed to generate text: {str(e)}")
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
        if self.gemini_llm:
            providers.append("gemini")
        logger.info(f"Available providers: {providers}")
        return providers