import axios from 'axios';

// Use relative URLs for all API calls to leverage the Vite proxy
const API_BASE_URL = '';

console.log('Environment:', import.meta.env.MODE);
console.log('API Base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for debugging (only in development)
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging (only in development)
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
      console.error('Response headers:', error.response.headers);
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error message:', error.message);
    }
    return Promise.reject(error);
  }
);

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