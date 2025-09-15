import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Server, 
  Brain,
  FileText,
  MessageCircleQuestion,
  BookOpen,
  CheckCircle,
  XCircle
} from 'lucide-react';

const Dashboard = () => {
  const [healthStatus, setHealthStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHealthStatus();
  }, []);

  const fetchHealthStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/health');
      if (response.ok) {
        const data = await response.json();
        setHealthStatus(data);
      } else {
        setHealthStatus({ status: 'error', error: 'API not responding' });
      }
    } catch (error) {
      console.error('Failed to fetch health status:', error);
      setHealthStatus({ status: 'error', error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      default:
        return <XCircle className="h-5 w-5 text-red-500" />;
    }
  };

  const features = [
    {
      name: 'Text Summarization',
      description: 'Summarize long texts into concise, meaningful summaries using advanced AI models.',
      icon: FileText,
      href: '/summarization',
      color: 'bg-blue-500'
    },
    {
      name: 'Document Q&A',
      description: 'Ask questions about uploaded documents and get intelligent answers.',
      icon: MessageCircleQuestion,
      href: '/qa',
      color: 'bg-green-500'
    },
    {
      name: 'Learning Paths',
      description: 'Generate personalized learning paths based on your goals and preferences.',
      icon: BookOpen,
      href: '/learning-path',
      color: 'bg-purple-500'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            AI Microservices Dashboard
          </h2>
          <p className="mt-1 text-gray-500">
            Modular AI services powered by LangChain and FastAPI
          </p>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Activity className="h-6 w-6 text-gray-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Service Status
                </dt>
                <dd className="flex items-center text-lg font-medium text-gray-900">
                  {getStatusIcon(healthStatus?.status)}
                  <span className="ml-2 capitalize">{healthStatus?.status || 'Unknown'}</span>
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Server className="h-6 w-6 text-gray-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Backend API
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  Port 8000
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Brain className="h-6 w-6 text-gray-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  AI Provider
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  Ollama (Local)
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.name} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center mb-4">
              <div className={`flex-shrink-0 p-2 rounded-lg ${feature.color}`}>
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="ml-3 text-lg font-medium text-gray-900">
                {feature.name}
              </h3>
            </div>
            <p className="text-gray-500 mb-4">
              {feature.description}
            </p>
            <a 
              href={feature.href} 
              className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 inline-block"
            >
              Get Started
            </a>
          </div>
        ))}
      </div>

      {/* API Information */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">API Information</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-900">Backend API</span>
            <code className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
              http://localhost:8000
            </code>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-900">API Documentation</span>
            <code className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
              http://localhost:8000/docs
            </code>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm font-medium text-gray-900">Health Check</span>
            <code className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
              http://localhost:8000/health
            </code>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;