#!/bin/bash

# Copy environment template
cp .env.example .env

echo "Environment file created from template."
echo "Please edit .env file to configure your API keys and settings."
echo ""

# Check if Ollama is installed
if command -v ollama &> /dev/null; then
    echo "Ollama is already installed."
    
    # Check if Ollama is running
    if curl -s http://localhost:11434/api/tags > /dev/null; then
        echo "Ollama is running and accessible."
        
        # List available models
        models=$(curl -s http://localhost:11434/api/tags | jq -r '.models[].name' 2>/dev/null)
        if [ ! -z "$models" ]; then
            echo "Available models:"
            echo "$models" | sed 's/^/  - /'
        else
            echo "No models found. Installing llama2..."
            ollama pull llama2
        fi
    else
        echo "Ollama is not running. Please start Ollama service."
        echo "Run: ollama serve"
    fi
else
    echo "Ollama is not installed."
    echo "Please install Ollama from: https://ollama.ai/"
    echo ""
    echo "Installation commands:"
    echo "  curl -fsSL https://ollama.ai/install.sh | sh"
    echo "  ollama serve"
    echo "  ollama pull llama2"
fi

echo ""
echo "Next steps:"
echo "1. Edit .env file with your configuration"
echo "2. Install Python dependencies: pip install -r requirements.txt"
echo "3. Start the API server: python main.py"