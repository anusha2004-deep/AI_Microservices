import React, { useState } from 'react';
import { summarizationAPI } from './services/api';

const Summarization = () => {
  const [text, setText] = useState('');
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    const wordCount = text.trim().split(/\s+/).length;
    if (text.trim().length < 50) {
      setError('Please enter at least 50 characters to summarize');
      return;
    }
    
    if (wordCount < 10) {
      setError('Please enter at least 10 words for meaningful summarization');
      return;
    }

    setIsLoading(true);
    setError('');
    setSummary('');

    try {
      console.log('Sending summarization request...');
      const response = await summarizationAPI.summarizeText({
        text: text.trim(),
        max_length: Math.min(500, Math.max(50, Math.floor(text.trim().split(/\s+/).length * 0.3))),
        provider: 'gemini'
      });

      console.log('Received response:', response);
      const data = response.data;
      setSummary(data.summary);
      
      // Calculate statistics
      const originalWords = text.trim().split(/\s+/).length;
      const summaryWords = data.summary.trim().split(/\s+/).length;
      const compressionRatio = ((originalWords - summaryWords) / originalWords * 100).toFixed(1);
      
      setStats({
        originalWords,
        summaryWords,
        compressionRatio,
        originalChars: text.length,
        summaryChars: data.summary.length
      });
      
    } catch (err) {
      console.error('Summarization error:', err);
      if (err.response) {
        setError(`API Error: ${err.response.data.detail || err.response.statusText || 'Failed to generate summary'}`);
        console.error('Response data:', err.response.data);
        console.error('Response status:', err.response.status);
      } else if (err.request) {
        setError('Network Error: Failed to connect to the API. Please make sure the backend is running on http://localhost:8000');
        console.error('Request data:', err.request);
      } else {
        setError(`Request Error: ${err.message || 'Failed to connect to the API. Please make sure the backend is running.'}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{
        fontSize: '2rem',
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: '1rem'
      }}>
        📝 Text Summarization
      </h2>
      
      <p style={{
        color: '#6b7280',
        marginBottom: '2rem'
      }}>
        Enter your text below to get an AI-powered summary
      </p>

      <form onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: 'bold',
            color: '#374151'
          }}>
            Text to Summarize (minimum 50 characters):
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your text here..."
            rows={8}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: '1rem',
              resize: 'vertical'
            }}
          />
          <div style={{
            marginTop: '0.25rem',
            fontSize: '0.875rem',
            color: text.length < 50 ? '#ef4444' : '#10b981'
          }}>
            Characters: {text.length}/50 minimum | Words: {text.trim() ? text.trim().split(/\s+/).length : 0}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || text.trim().length < 50}
          style={{
            backgroundColor: isLoading || text.trim().length < 50 ? '#9ca3af' : '#2563eb',
            color: 'white',
            padding: '0.75rem 1.5rem',
            border: 'none',
            borderRadius: '4px',
            fontSize: '1rem',
            cursor: isLoading || text.trim().length < 50 ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? '🔄 Generating Summary...' : '✨ Generate Summary'}
        </button>
      </form>

      {error && (
        <div style={{
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#dc2626',
          padding: '1rem',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          ❌ {error}
        </div>
      )}

      {summary && (
        <div>
          <div style={{
            backgroundColor: '#f0f9ff',
            border: '1px solid #bae6fd',
            padding: '1.5rem',
            borderRadius: '4px',
            marginBottom: '1rem'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem'
            }}>
              <h3 style={{
                color: '#0369a1',
                margin: 0,
                fontSize: '1.25rem',
                fontWeight: 'bold'
              }}>
                📋 Summary:
              </h3>
              <button
                onClick={copyToClipboard}
                style={{
                  backgroundColor: copySuccess ? '#10b981' : '#3b82f6',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                {copySuccess ? '✅ Copied!' : '📋 Copy'}
              </button>
            </div>
            <p style={{
              color: '#0c4a6e',
              lineHeight: '1.6',
              margin: 0
            }}>
              {summary}
            </p>
          </div>
          
          {stats && (
            <div style={{
              backgroundColor: '#f9fafb',
              border: '1px solid #e5e7eb',
              padding: '1rem',
              borderRadius: '4px',
              marginBottom: '1rem'
            }}>
              <h4 style={{
                color: '#374151',
                marginBottom: '0.75rem',
                fontSize: '1rem',
                fontWeight: 'bold'
              }}>
                📊 Statistics:
              </h4>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '1rem'
              }}>
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>Original Words</div>
                  <div style={{ color: '#1f2937', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    {stats.originalWords}
                  </div>
                </div>
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>Summary Words</div>
                  <div style={{ color: '#1f2937', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    {stats.summaryWords}
                  </div>
                </div>
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>Compression</div>
                  <div style={{ color: '#059669', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    {stats.compressionRatio}%
                  </div>
                </div>
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>Characters Saved</div>
                  <div style={{ color: '#dc2626', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    {stats.originalChars - stats.summaryChars}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{
        marginTop: '2rem',
        padding: '1rem',
        backgroundColor: '#f9fafb',
        borderRadius: '4px',
        border: '1px solid #e5e7eb'
      }}>
        <h4 style={{
          color: '#374151',
          marginBottom: '0.5rem',
          fontSize: '1rem',
          fontWeight: 'bold'
        }}>
          💡 Tips:
        </h4>
        <ul style={{
          color: '#6b7280',
          marginLeft: '1rem',
          lineHeight: '1.5'
        }}>
          <li>Provide at least 50 characters for meaningful summarization</li>
          <li>Longer texts (200+ words) produce better summaries</li>
          <li>The AI will identify key points and create a concise summary</li>
        </ul>
      </div>
    </div>
  );
};

export default Summarization;