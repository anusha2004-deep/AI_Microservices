import React, { useState } from 'react';
import { qaAPI } from './services/api';

const DocumentQA = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [documents, setDocuments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState('');
  const [uploadedDocId, setUploadedDocId] = useState(null);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      setError('Please select a file to upload');
      return;
    }

    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Please upload a PDF, DOCX, or TXT file');
      return;
    }

    setIsUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await qaAPI.uploadDocument(formData);
      
      setUploadedDocId(response.data.document_id);
      setDocuments(prev => [...prev, {
        id: response.data.document_id,
        filename: response.data.filename,
        size: response.data.file_size
      }]);
      setSelectedFile(null);
      document.getElementById('file-input').value = '';
      setError(''); // Clear any previous errors
      
    } catch (err) {
      if (err.response) {
        setError(err.response.data.detail || 'Failed to upload document');
      } else {
        setError('Failed to connect to the API. Please make sure the backend is running.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      setError('Please enter a question');
      return;
    }

    setIsAsking(true);
    setError('');
    setAnswer('');

    try {
      const response = await qaAPI.askQuestion({
        question: question.trim(),
        document_ids: uploadedDocId ? [uploadedDocId] : [],
        provider: 'ollama'
      });

      setAnswer(response.data.answer);
      setError(''); // Clear any previous errors
      
    } catch (err) {
      if (err.response) {
        setError(err.response.data.detail || 'Failed to get answer');
      } else {
        setError('Failed to connect to the API. Please make sure the backend is running.');
      }
    } finally {
      setIsAsking(false);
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
        ❓ Document Q&A
      </h2>
      
      <p style={{
        color: '#6b7280',
        marginBottom: '2rem'
      }}>
        Upload documents and ask questions about their content
      </p>

      {/* File Upload Section */}
      <div style={{
        backgroundColor: '#f9fafb',
        padding: '1.5rem',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        marginBottom: '2rem'
      }}>
        <h3 style={{
          fontSize: '1.25rem',
          fontWeight: 'bold',
          color: '#374151',
          marginBottom: '1rem'
        }}>
          📎 Upload Document
        </h3>
        
        <form onSubmit={handleFileUpload}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: 'bold',
              color: '#374151'
            }}>
              Select File (PDF, DOCX, or TXT):
            </label>
            <input
              id="file-input"
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={(e) => setSelectedFile(e.target.files[0])}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #d1d5db',
                borderRadius: '4px'
              }}
            />
          </div>
          
          <button
            type="submit"
            disabled={isUploading || !selectedFile}
            style={{
              backgroundColor: isUploading || !selectedFile ? '#9ca3af' : '#16a34a',
              color: 'white',
              padding: '0.75rem 1.5rem',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: isUploading || !selectedFile ? 'not-allowed' : 'pointer'
            }}
          >
            {isUploading ? '📤 Uploading...' : '📤 Upload Document'}
          </button>
        </form>
      </div>

      {/* Uploaded Documents */}
      {documents.length > 0 && (
        <div style={{
          backgroundColor: '#f0f9ff',
          padding: '1rem',
          borderRadius: '8px',
          border: '1px solid #bae6fd',
          marginBottom: '2rem'
        }}>
          <h4 style={{
            color: '#0369a1',
            marginBottom: '0.5rem',
            fontSize: '1rem',
            fontWeight: 'bold'
          }}>
            📚 Uploaded Documents:
          </h4>
          {documents.map((doc, index) => (
            <div key={index} style={{
              color: '#0c4a6e',
              fontSize: '0.9rem',
              marginBottom: '0.25rem'
            }}>
              • {doc.filename} ({Math.round(doc.size / 1024)} KB)
            </div>
          ))}
        </div>
      )}

      {/* Question Section */}
      <div style={{
        backgroundColor: '#fff',
        padding: '1.5rem',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        marginBottom: '2rem'
      }}>
        <h3 style={{
          fontSize: '1.25rem',
          fontWeight: 'bold',
          color: '#374151',
          marginBottom: '1rem'
        }}>
          💬 Ask a Question
        </h3>
        
        <form onSubmit={handleAskQuestion}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: 'bold',
              color: '#374151'
            }}>
              Your Question:
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={uploadedDocId ? "Ask anything about your uploaded document..." : "Ask any general question..."}
              rows={3}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '1rem',
                resize: 'vertical'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isAsking || !question.trim()}
            style={{
              backgroundColor: isAsking || !question.trim() ? '#9ca3af' : '#2563eb',
              color: 'white',
              padding: '0.75rem 1.5rem',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: isAsking || !question.trim() ? 'not-allowed' : 'pointer'
            }}
          >
            {isAsking ? '🤔 Thinking...' : '🤖 Get Answer'}
          </button>
        </form>
      </div>

      {/* Error Display */}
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

      {/* Answer Display */}
      {answer && (
        <div style={{
          backgroundColor: '#f0f9ff',
          border: '1px solid #bae6fd',
          padding: '1.5rem',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          <h3 style={{
            color: '#0369a1',
            marginBottom: '1rem',
            fontSize: '1.25rem',
            fontWeight: 'bold'
          }}>
            🤖 Answer:
          </h3>
          <p style={{
            color: '#0c4a6e',
            lineHeight: '1.6',
            margin: 0,
            whiteSpace: 'pre-wrap'
          }}>
            {answer}
          </p>
        </div>
      )}

      {/* Instructions */}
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
          📋 How to use:
        </h4>
        <ol style={{
          color: '#6b7280',
          marginLeft: '1rem',
          lineHeight: '1.5'
        }}>
          <li>Upload a document (PDF, DOCX, or TXT file)</li>
          <li>Ask questions about the document content</li>
          <li>You can also ask general questions without uploading a document</li>
          <li>The AI will provide answers based on the document content or general knowledge</li>
        </ol>
      </div>
    </div>
  );
};

export default DocumentQA;