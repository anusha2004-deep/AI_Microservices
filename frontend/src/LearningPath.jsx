import React, { useState } from 'react';
import { learningAPI } from './services/api';

const LearningPath = () => {
  const [goals, setGoals] = useState([{ topic: '', proficiency_level: 'beginner', time_commitment: '' }]);
  const [background, setBackground] = useState('');
  const [learningStyle, setLearningStyle] = useState('visual');
  const [duration, setDuration] = useState(12);
  const [learningPath, setLearningPath] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [templates, setTemplates] = useState(null);

  const addGoal = () => {
    setGoals([...goals, { topic: '', proficiency_level: 'beginner', time_commitment: '' }]);
  };

  const removeGoal = (index) => {
    if (goals.length > 1) {
      setGoals(goals.filter((_, i) => i !== index));
    }
  };

  const updateGoal = (index, field, value) => {
    const newGoals = [...goals];
    newGoals[index][field] = value;
    setGoals(newGoals);
  };

  const loadTemplates = async () => {
    try {
      const response = await learningAPI.getTemplates();
      setTemplates(response.data.templates);
    } catch (err) {
      console.log('Could not load templates');
    }
  };

  const loadTemplate = (templateKey) => {
    if (templates && templates[templateKey]) {
      const template = templates[templateKey];
      setGoals(template.goals);
      setDuration(template.duration_weeks);
      setBackground(template.description);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    
    // Validation
    const validGoals = goals.filter(goal => goal.topic.trim() && goal.time_commitment.trim());
    if (validGoals.length === 0) {
      setError('Please add at least one learning goal with topic and time commitment');
      return;
    }

    setIsGenerating(true);
    setError('');
    setLearningPath(null);

    try {
      const response = await learningAPI.generateLearningPath({
        goals: validGoals,
        background: background.trim() || 'No specific background provided',
        preferred_learning_style: learningStyle,
        duration_weeks: duration,
        provider: 'ollama'
      });

      setLearningPath(response.data);
      
    } catch (err) {
      if (err.response) {
        setError(err.response.data.detail || 'Failed to generate learning path');
      } else {
        setError('Failed to connect to the API. Please make sure the backend is running.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  React.useEffect(() => {
    loadTemplates();
  }, []);

  return (
    <div>
      <h2 style={{
        fontSize: '2rem',
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: '1rem'
      }}>
        📚 Learning Path Generator
      </h2>
      
      <p style={{
        color: '#6b7280',
        marginBottom: '2rem'
      }}>
        Create personalized learning paths based on your goals and preferences
      </p>

      {/* Templates Section */}
      {templates && (
        <div style={{
          backgroundColor: '#f0f9ff',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #bae6fd',
          marginBottom: '2rem'
        }}>
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: '#0369a1',
            marginBottom: '1rem'
          }}>
            🎯 Quick Start Templates
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1rem'
          }}>
            {Object.entries(templates).map(([key, template]) => (
              <div key={key} style={{
                backgroundColor: 'white',
                padding: '1rem',
                borderRadius: '6px',
                border: '1px solid #e0f2fe'
              }}>
                <h4 style={{ color: '#0c4a6e', marginBottom: '0.5rem', fontSize: '1rem' }}>
                  {template.name}
                </h4>
                <p style={{ color: '#075985', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                  {template.description}
                </p>
                <button
                  onClick={() => loadTemplate(key)}
                  style={{
                    backgroundColor: '#0ea5e9',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    cursor: 'pointer'
                  }}
                >
                  Use Template
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form Section */}
      <form onSubmit={handleGenerate} style={{
        backgroundColor: '#fff',
        padding: '2rem',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        marginBottom: '2rem'
      }}>
        <h3 style={{
          fontSize: '1.25rem',
          fontWeight: 'bold',
          color: '#374151',
          marginBottom: '1.5rem'
        }}>
          🎯 Define Your Learning Goals
        </h3>

        {/* Goals Section */}
        {goals.map((goal, index) => (
          <div key={index} style={{
            backgroundColor: '#f9fafb',
            padding: '1.5rem',
            borderRadius: '6px',
            border: '1px solid #f3f4f6',
            marginBottom: '1rem'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem'
            }}>
              <h4 style={{ color: '#374151', margin: 0 }}>Goal {index + 1}</h4>
              {goals.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeGoal(index)}
                  style={{
                    backgroundColor: '#ef4444',
                    color: 'white',
                    padding: '0.25rem 0.5rem',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 200px 200px',
              gap: '1rem',
              alignItems: 'end'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  color: '#374151'
                }}>
                  Topic/Subject:
                </label>
                <input
                  type="text"
                  value={goal.topic}
                  onChange={(e) => updateGoal(index, 'topic', e.target.value)}
                  placeholder="e.g., Python Programming, Machine Learning"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px'
                  }}
                />
              </div>
              
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  color: '#374151'
                }}>
                  Level:
                </label>
                <select
                  value={goal.proficiency_level}
                  onChange={(e) => updateGoal(index, 'proficiency_level', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px'
                  }}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  color: '#374151'
                }}>
                  Time/Week:
                </label>
                <input
                  type="text"
                  value={goal.time_commitment}
                  onChange={(e) => updateGoal(index, 'time_commitment', e.target.value)}
                  placeholder="e.g., 10 hours/week"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px'
                  }}
                />
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addGoal}
          style={{
            backgroundColor: '#10b981',
            color: 'white',
            padding: '0.5rem 1rem',
            border: 'none',
            borderRadius: '4px',
            fontSize: '0.875rem',
            cursor: 'pointer',
            marginBottom: '1.5rem'
          }}
        >
          + Add Another Goal
        </button>

        {/* Additional Settings */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 200px 150px',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: 'bold',
              color: '#374151'
            }}>
              Background/Experience:
            </label>
            <textarea
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="Describe your current knowledge and experience..."
              rows={3}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                resize: 'vertical'
              }}
            />
          </div>
          
          <div>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: 'bold',
              color: '#374151'
            }}>
              Learning Style:
            </label>
            <select
              value={learningStyle}
              onChange={(e) => setLearningStyle(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '4px'
              }}
            >
              <option value="visual">Visual</option>
              <option value="auditory">Auditory</option>
              <option value="kinesthetic">Hands-on</option>
              <option value="mixed">Mixed</option>
            </select>
          </div>
          
          <div>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: 'bold',
              color: '#374151'
            }}>
              Duration (weeks):
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value) || 12)}
              min={1}
              max={52}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '4px'
              }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          style={{
            backgroundColor: isGenerating ? '#9ca3af' : '#7c3aed',
            color: 'white',
            padding: '0.75rem 2rem',
            border: 'none',
            borderRadius: '4px',
            fontSize: '1rem',
            cursor: isGenerating ? 'not-allowed' : 'pointer'
          }}
        >
          {isGenerating ? '🔄 Generating Path...' : '✨ Generate Learning Path'}
        </button>
      </form>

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

      {/* Learning Path Display */}
      {learningPath && (
        <div style={{
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
          padding: '2rem',
          borderRadius: '8px'
        }}>
          <h3 style={{
            color: '#1e293b',
            marginBottom: '1rem',
            fontSize: '1.5rem',
            fontWeight: 'bold'
          }}>
            🎓 {learningPath.path_title}
          </h3>
          
          <div style={{
            backgroundColor: '#dbeafe',
            padding: '1rem',
            borderRadius: '6px',
            marginBottom: '1.5rem'
          }}>
            <h4 style={{ color: '#1e40af', marginBottom: '0.5rem' }}>📋 Prerequisites:</h4>
            <ul style={{ color: '#3730a3', marginLeft: '1rem' }}>
              {learningPath.prerequisites.map((prereq, index) => (
                <li key={index}>{prereq}</li>
              ))}
            </ul>
          </div>

          <h4 style={{
            color: '#1e293b',
            marginBottom: '1rem',
            fontSize: '1.25rem',
            fontWeight: 'bold'
          }}>
            📅 Weekly Learning Plan ({learningPath.total_duration_weeks} weeks):
          </h4>
          
          <div style={{
            display: 'grid',
            gap: '1rem'
          }}>
            {learningPath.steps.map((step, index) => (
              <div key={index} style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h5 style={{
                  color: '#7c3aed',
                  marginBottom: '0.5rem',
                  fontSize: '1.1rem',
                  fontWeight: 'bold'
                }}>
                  {step.title}
                </h5>
                <p style={{
                  color: '#4b5563',
                  marginBottom: '1rem',
                  lineHeight: '1.5'
                }}>
                  {step.description}
                </p>
                <div style={{
                  backgroundColor: '#f9fafb',
                  padding: '1rem',
                  borderRadius: '4px',
                  marginBottom: '0.5rem'
                }}>
                  <h6 style={{
                    color: '#374151',
                    marginBottom: '0.5rem',
                    fontWeight: 'bold'
                  }}>
                    📚 Resources & Activities:
                  </h6>
                  <ul style={{ color: '#6b7280', marginLeft: '1rem' }}>
                    {step.resources.map((resource, resourceIndex) => (
                      <li key={resourceIndex}>{resource}</li>
                    ))}
                  </ul>
                </div>
                <div style={{
                  color: '#059669',
                  fontSize: '0.875rem',
                  fontWeight: 'bold'
                }}>
                  ⏱️ Estimated Time: {step.estimated_hours} hours
                </div>
              </div>
            ))}
          </div>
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
          💡 Tips for creating effective learning paths:
        </h4>
        <ul style={{
          color: '#6b7280',
          marginLeft: '1rem',
          lineHeight: '1.5'
        }}>
          <li>Be specific about your learning goals and current skill level</li>
          <li>Provide realistic time commitments you can maintain consistently</li>
          <li>Include your background to get more personalized recommendations</li>
          <li>Choose a duration that matches your learning objectives</li>
        </ul>
      </div>
    </div>
  );
};

export default LearningPath;