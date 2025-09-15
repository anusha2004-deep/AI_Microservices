import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Summarization API
export const summarizationAPI = {
  summarizeText: (data) => api.post('/api/v1/summarize', data),
  getProviders: () => api.get('/api/v1/summarize/providers'),
  summarizeBatch: (texts, maxLength = 150, provider = 'ollama') => 
    api.post('/api/v1/summarize/batch', { texts, max_length: maxLength, provider }),
};

// Q&A API
export const qaAPI = {
  uploadDocument: (formData) => api.post('/api/v1/upload-document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  askQuestion: (data) => api.post('/api/v1/qa', data),
  getDocuments: () => api.get('/api/v1/documents'),
  getDocument: (docId) => api.get(`/api/v1/documents/${docId}`),
  deleteDocument: (docId) => api.delete(`/api/v1/documents/${docId}`),
  askQuestionsBatch: (data) => api.post('/api/v1/qa/batch', data),
};

// Learning Path API
export const learningAPI = {
  generateLearningPath: (data) => api.post('/api/v1/learning-path', data),
  getTemplates: () => api.get('/api/v1/learning-path/templates'),
  evaluateProgress: (data) => api.post('/api/v1/learning-path/evaluate', data),
};

// General API
export const generalAPI = {
  getHealth: () => api.get('/health'),
  getRoot: () => api.get('/'),
};

export default api;