# Copy environment template
copy-item ".env.example" ".env"

Write-Host "Environment file created from template."
Write-Host "Please edit .env file to configure your API keys and settings."
Write-Host ""

# Check if Ollama is installed
if (Get-Command "ollama" -ErrorAction SilentlyContinue) {
    Write-Host "Ollama is already installed."
    
    # Check if Ollama is running
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -Method GET -TimeoutSec 5
        Write-Host "Ollama is running and accessible."
        
        # List available models
        $models = ($response.Content | ConvertFrom-Json).models
        if ($models.Count -gt 0) {
            Write-Host "Available models:"
            foreach ($model in $models) {
                Write-Host "  - $($model.name)"
            }
        } else {
            Write-Host "No models found. Installing llama2..."
            ollama pull llama2
        }
    } catch {
        Write-Host "Ollama is not running. Please start Ollama service."
        Write-Host "Run: ollama serve"
    }
} else {
    Write-Host "Ollama is not installed."
    Write-Host "Please install Ollama from: https://ollama.ai/"
    Write-Host ""
    Write-Host "After installation, run:"
    Write-Host "  ollama serve"
    Write-Host "  ollama pull llama2"
}

Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Edit .env file with your configuration"
Write-Host "2. Install Python dependencies: pip install -r requirements.txt"
Write-Host "3. Start the API server: python main.py"