from fastapi import APIRouter, HTTPException
from typing import List
from models.schemas import LearningPathRequest, LearningPathResponse, LearningStep
from services.llm_service import LLMService

router = APIRouter(prefix="/api/v1", tags=["learning"])

# Initialize services
llm_service = LLMService()

@router.post("/learning-path", response_model=LearningPathResponse)
async def generate_learning_path(request: LearningPathRequest):
    """
    Generate a personalized learning path based on goals and preferences
    """
    try:
        # Construct detailed prompt for learning path generation
        goals_text = "\n".join([
            f"- {goal.topic} (Level: {goal.proficiency_level}, Time: {goal.time_commitment})"
            for goal in request.goals
        ])
        
        prompt = f"""
        Create a detailed {request.duration_weeks}-week personalized learning path based on the following information:

        LEARNING GOALS:
        {goals_text}

        USER BACKGROUND: {request.background or "Not specified"}
        PREFERRED LEARNING STYLE: {request.preferred_learning_style or "Mixed"}
        
        Please structure the response as a JSON-like format with the following structure:
        - Path Title: A descriptive title for the learning path
        - Prerequisites: List any prerequisites needed
        - Weekly Steps: For each week (1-{request.duration_weeks}), provide:
          - Week number
          - Title for that week
          - Description of what to learn/do
          - Specific resources or activities (at least 3)
          - Estimated hours needed
        
        Focus on:
        1. Progressive difficulty building from basics to advanced
        2. Practical, hands-on learning opportunities
        3. Real-world applications and projects
        4. Regular assessment and practice
        5. Adaptation to the specified learning style
        
        Generate a comprehensive learning path:
        """
        
        # Generate learning path using the specified provider
        raw_response = await llm_service.generate_text(prompt, request.provider.value)
        
        # Parse the response and structure it
        learning_path = await _parse_learning_path_response(
            raw_response, request.duration_weeks
        )
        
        return LearningPathResponse(
            path_title=learning_path["title"],
            total_duration_weeks=request.duration_weeks,
            steps=learning_path["steps"],
            prerequisites=learning_path["prerequisites"],
            provider_used=request.provider.value
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Learning path generation failed: {str(e)}")

async def _parse_learning_path_response(self, response: str, duration_weeks: int) -> dict:
    """
    Parse and structure the LLM response into a learning path format
    """
    try:
        lines = response.strip().split('\n')
        
        # Extract title
        title = "Personalized Learning Path"
        for line in lines:
            if "title" in line.lower() or "path" in line.lower():
                if ":" in line:
                    title = line.split(":", 1)[1].strip()
                    break
        
        # Extract prerequisites
        prerequisites = []
        in_prereq_section = False
        for line in lines:
            if "prerequisite" in line.lower():
                in_prereq_section = True
                continue
            if in_prereq_section and line.strip().startswith("-"):
                prerequisites.append(line.strip()[1:].strip())
            elif in_prereq_section and not line.strip():
                break
        
        # Generate structured weekly steps
        steps = []
        for week in range(1, duration_weeks + 1):
            # Create a basic structure if parsing fails
            step = LearningStep(
                week=week,
                title=f"Week {week}: Core Learning",
                description=f"Focus on fundamental concepts and practical applications for week {week}",
                resources=[
                    "Online tutorials and documentation",
                    "Hands-on practice exercises",
                    "Community forums and discussion groups"
                ],
                estimated_hours=8
            )
            
            # Try to extract specific information for this week from the response
            week_info = self._extract_week_info(response, week)
            if week_info:
                step.title = week_info.get("title", step.title)
                step.description = week_info.get("description", step.description)
                step.resources = week_info.get("resources", step.resources)
                step.estimated_hours = week_info.get("hours", step.estimated_hours)
            
            steps.append(step)
        
        return {
            "title": title,
            "prerequisites": prerequisites if prerequisites else ["Basic computer literacy", "Internet access"],
            "steps": steps
        }
        
    except Exception:
        # Fallback to generated structure if parsing fails
        return self._generate_fallback_learning_path(duration_weeks)

def _extract_week_info(self, response: str, week_num: int) -> dict:
    """Extract information for a specific week from the response"""
    try:
        lines = response.lower().split('\n')
        week_section = []
        in_week_section = False
        
        for line in lines:
            if f"week {week_num}" in line:
                in_week_section = True
                week_section.append(line)
            elif in_week_section:
                if f"week {week_num + 1}" in line:
                    break
                week_section.append(line)
        
        if not week_section:
            return None
        
        # Parse the week section
        info = {}
        for line in week_section:
            if "title" in line and ":" in line:
                info["title"] = line.split(":", 1)[1].strip()
            elif "description" in line and ":" in line:
                info["description"] = line.split(":", 1)[1].strip()
            elif "hours" in line and any(char.isdigit() for char in line):
                numbers = [int(s) for s in line.split() if s.isdigit()]
                if numbers:
                    info["hours"] = numbers[0]
        
        return info if info else None
        
    except Exception:
        return None

def _generate_fallback_learning_path(self, duration_weeks: int) -> dict:
    """Generate a fallback learning path structure"""
    steps = []
    
    # Define learning phases
    phases = [
        ("Foundation", "Build fundamental understanding and setup"),
        ("Core Concepts", "Learn essential concepts and principles"),
        ("Practical Application", "Apply knowledge through hands-on projects"),
        ("Advanced Topics", "Explore advanced features and best practices"),
        ("Integration & Projects", "Create comprehensive projects"),
        ("Optimization & Mastery", "Refine skills and optimize solutions")
    ]
    
    weeks_per_phase = max(1, duration_weeks // len(phases))
    
    for week in range(1, duration_weeks + 1):
        phase_index = min((week - 1) // weeks_per_phase, len(phases) - 1)
        phase_name, phase_desc = phases[phase_index]
        
        step = LearningStep(
            week=week,
            title=f"Week {week}: {phase_name}",
            description=f"{phase_desc} - Week {week} focus",
            resources=[
                "Curated learning materials",
                "Interactive tutorials",
                "Practice exercises",
                "Community resources"
            ],
            estimated_hours=8
        )
        steps.append(step)
    
    return {
        "title": "Comprehensive Learning Path",
        "prerequisites": ["Basic computer literacy", "Internet access", "Commitment to learning"],
        "steps": steps
    }

@router.get("/learning-path/templates")
async def get_learning_path_templates():
    """
    Get predefined learning path templates for common topics
    """
    templates = {
        "programming_beginner": {
            "name": "Programming for Beginners",
            "duration_weeks": 12,
            "goals": [
                {"topic": "Programming Fundamentals", "proficiency_level": "beginner", "time_commitment": "10 hours/week"},
                {"topic": "Web Development", "proficiency_level": "beginner", "time_commitment": "8 hours/week"}
            ],
            "description": "A comprehensive introduction to programming and web development"
        },
        "data_science": {
            "name": "Data Science Mastery",
            "duration_weeks": 16,
            "goals": [
                {"topic": "Python Programming", "proficiency_level": "intermediate", "time_commitment": "8 hours/week"},
                {"topic": "Machine Learning", "proficiency_level": "beginner", "time_commitment": "10 hours/week"},
                {"topic": "Data Analysis", "proficiency_level": "beginner", "time_commitment": "6 hours/week"}
            ],
            "description": "Complete data science learning path from basics to advanced ML"
        },
        "ai_ml": {
            "name": "AI & Machine Learning",
            "duration_weeks": 20,
            "goals": [
                {"topic": "Machine Learning", "proficiency_level": "intermediate", "time_commitment": "12 hours/week"},
                {"topic": "Deep Learning", "proficiency_level": "beginner", "time_commitment": "10 hours/week"},
                {"topic": "AI Ethics", "proficiency_level": "beginner", "time_commitment": "4 hours/week"}
            ],
            "description": "Advanced AI and ML concepts with practical applications"
        }
    }
    
    return {"templates": templates}

@router.post("/learning-path/evaluate")
async def evaluate_learning_progress(
    completed_weeks: int,
    total_weeks: int,
    topics_mastered: List[str],
    current_challenges: List[str],
    provider: str = "ollama"
):
    """
    Evaluate learning progress and provide recommendations
    """
    try:
        prompt = f"""
        Evaluate the learning progress and provide recommendations:

        PROGRESS SUMMARY:
        - Completed: {completed_weeks}/{total_weeks} weeks ({(completed_weeks/total_weeks)*100:.1f}%)
        - Topics Mastered: {', '.join(topics_mastered) if topics_mastered else 'None reported'}
        - Current Challenges: {', '.join(current_challenges) if current_challenges else 'None reported'}

        Please provide:
        1. Progress Assessment (Good/Needs Improvement/Excellent)
        2. Strengths identified
        3. Areas for improvement
        4. Specific recommendations for next steps
        5. Motivation and encouragement

        Evaluation:
        """

        evaluation = await llm_service.generate_text(prompt, provider)
        
        return {
            "progress_percentage": (completed_weeks / total_weeks) * 100,
            "weeks_completed": completed_weeks,
            "weeks_remaining": total_weeks - completed_weeks,
            "evaluation": evaluation,
            "provider_used": provider
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Progress evaluation failed: {str(e)}")

# Fix the method reference issue by making it a module-level function
async def _parse_learning_path_response(response: str, duration_weeks: int) -> dict:
    """
    Parse and structure the LLM response into a learning path format
    """
    try:
        lines = response.strip().split('\n')
        
        # Extract title
        title = "Personalized Learning Path"
        for line in lines:
            if any(keyword in line.lower() for keyword in ["title", "path", "plan"]):
                if ":" in line:
                    title = line.split(":", 1)[1].strip()
                    break
        
        # Extract prerequisites
        prerequisites = []
        in_prereq_section = False
        for line in lines:
            if "prerequisite" in line.lower():
                in_prereq_section = True
                continue
            if in_prereq_section and line.strip().startswith("-"):
                prerequisites.append(line.strip()[1:].strip())
            elif in_prereq_section and not line.strip():
                break
        
        # Generate structured weekly steps
        steps = []
        for week in range(1, duration_weeks + 1):
            step = LearningStep(
                week=week,
                title=f"Week {week}: Progressive Learning",
                description=f"Structured learning activities and skill development for week {week}",
                resources=[
                    "Curated educational content",
                    "Interactive exercises and tutorials",
                    "Practical projects and assignments",
                    "Assessment and feedback tools"
                ],
                estimated_hours=8
            )
            steps.append(step)
        
        return {
            "title": title,
            "prerequisites": prerequisites if prerequisites else ["Basic computer literacy", "Internet access"],
            "steps": steps
        }
        
    except Exception:
        # Fallback structure
        return _generate_fallback_learning_path(duration_weeks)

def _generate_fallback_learning_path(duration_weeks: int) -> dict:
    """Generate a fallback learning path structure"""
    steps = []
    
    # Define learning phases
    phases = [
        ("Foundation", "Build fundamental understanding"),
        ("Core Learning", "Master essential concepts"),
        ("Application", "Apply knowledge practically"),
        ("Advanced Topics", "Explore complex subjects"),
        ("Projects", "Create real-world solutions"),
        ("Mastery", "Achieve proficiency")
    ]
    
    weeks_per_phase = max(1, duration_weeks // len(phases))
    
    for week in range(1, duration_weeks + 1):
        phase_index = min((week - 1) // weeks_per_phase, len(phases) - 1)
        phase_name, phase_desc = phases[phase_index]
        
        step = LearningStep(
            week=week,
            title=f"Week {week}: {phase_name}",
            description=f"{phase_desc} - Structured learning for week {week}",
            resources=[
                "Educational materials and resources",
                "Hands-on practice exercises",
                "Community support and discussions",
                "Progress tracking tools"
            ],
            estimated_hours=8
        )
        steps.append(step)
    
    return {
        "title": "Comprehensive Learning Journey",
        "prerequisites": ["Basic computer literacy", "Internet access", "Learning commitment"],
        "steps": steps
    }