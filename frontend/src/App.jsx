import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Summarization from './Summarization';
import DocumentQA from './DocumentQA';
import LearningPath from './LearningPath';

function HomePage() {
  return (
    <div>
      <h1 style={{
        fontSize: '2.5rem',
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#1f2937',
        marginBottom: '1rem'
      }}>
        🤖 AI Microservices Platform
      </h1>
      
      <p style={{
        fontSize: '1.2rem',
        textAlign: 'center',
        color: '#6b7280',
        marginBottom: '2rem'
      }}>
        Welcome, Anusha! Your AI platform is running successfully.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          backgroundColor: '#dbeafe',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3 style={{ color: '#1e40af', marginBottom: '0.5rem' }}>📝 Text Summarization</h3>
          <p style={{ color: '#3730a3', fontSize: '0.9rem' }}>Generate AI-powered summaries from long texts</p>
          <Link 
            to="/summarization"
            style={{
              display: 'inline-block',
              marginTop: '1rem',
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '0.5rem 1rem',
              border: 'none',
              borderRadius: '4px',
              textDecoration: 'none',
              cursor: 'pointer'
            }}
          >
            Try It Now
          </Link>
        </div>

        <div style={{
          backgroundColor: '#dcfce7',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3 style={{ color: '#166534', marginBottom: '0.5rem' }}>❓ Document Q&A</h3>
          <p style={{ color: '#15803d', fontSize: '0.9rem' }}>Ask questions about your documents</p>
          <Link 
            to="/qa"
            style={{
              display: 'inline-block',
              marginTop: '1rem',
              backgroundColor: '#16a34a',
              color: 'white',
              padding: '0.5rem 1rem',
              border: 'none',
              borderRadius: '4px',
              textDecoration: 'none',
              cursor: 'pointer'
            }}
          >
            Try It Now
          </Link>
        </div>

        <div style={{
          backgroundColor: '#f3e8ff',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3 style={{ color: '#7c3aed', marginBottom: '0.5rem' }}>📚 Learning Paths</h3>
          <p style={{ color: '#8b5cf6', fontSize: '0.9rem' }}>Create personalized learning plans</p>
          <Link 
            to="/learning-path"
            style={{
              display: 'inline-block',
              marginTop: '1rem',
              backgroundColor: '#7c3aed',
              color: 'white',
              padding: '0.5rem 1rem',
              border: 'none',
              borderRadius: '4px',
              textDecoration: 'none',
              cursor: 'pointer'
            }}
          >
            Try It Now
          </Link>
        </div>
      </div>

      <div style={{
        backgroundColor: '#f9fafb',
        padding: '1.5rem',
        borderRadius: '8px',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ color: '#374151', marginBottom: '1rem' }}>🚀 Quick Links</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <a 
            href="http://localhost:8000/docs" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{
              color: '#2563eb',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              backgroundColor: 'white',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          >
            📖 API Documentation
          </a>
          <a 
            href="http://localhost:8000/health" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{
              color: '#16a34a',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              backgroundColor: 'white',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          >
            ❤️ Health Check
          </a>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#f3f4f6',
        padding: '2rem',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '2rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <nav style={{ marginBottom: '2rem' }}>
            <Link 
              to="/" 
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                marginRight: '1rem',
                backgroundColor: '#f3f4f6',
                borderRadius: '4px'
              }}
            >
              🏠 Home
            </Link>
            <Link 
              to="/summarization" 
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                marginRight: '1rem',
                backgroundColor: '#f3f4f6',
                borderRadius: '4px'
              }}
            >
              📝 Summarization
            </Link>
            <Link 
              to="/qa" 
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                marginRight: '1rem',
                backgroundColor: '#f3f4f6',
                borderRadius: '4px'
              }}
            >
              ❓ Document Q&A
            </Link>
            <Link 
              to="/learning-path" 
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                marginRight: '1rem',
                backgroundColor: '#f3f4f6',
                borderRadius: '4px'
              }}
            >
              📚 Learning Path
            </Link>
          </nav>
          
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/summarization" element={<Summarization />} />
            <Route path="/qa" element={<DocumentQA />} />
            <Route path="/learning-path" element={<LearningPath />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;