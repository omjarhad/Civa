from fastapi import APIRouter, HTTPException
from app.models.quiz import QuizRequest, QuizResponse, QuizQuestion
from app.services.langchain_service import langchain_service
import json

router = APIRouter()

@router.post("/generate", response_model=QuizResponse)
async def generate_quiz(request: QuizRequest):
    try:
        # Generate quiz using LangChain
        quiz_json = await langchain_service.generate_quiz(
            topic=request.topic,
            num_questions=request.numberOfQuestions,
            difficulty=request.difficulty,
            standard=request.standard
        )
        
        # Parse JSON response
        try:
            quiz_data = json.loads(quiz_json)
            
            # Handle different JSON structures
            if "questions" in quiz_data:
                questions_data = quiz_data["questions"]
            elif isinstance(quiz_data, list):
                questions_data = quiz_data
            else:
                questions_data = [quiz_data]
            
            # Convert to QuizQuestion objects
            questions = [
                QuizQuestion(
                    question=q["question"],
                    options=q["options"],
                    correctAnswer=q["correctAnswer"],
                    explanation=q["explanation"]
                )
                for q in questions_data
            ]
            
        except json.JSONDecodeError as e:
            raise HTTPException(status_code=500, detail=f"Invalid JSON response from AI: {str(e)}")
        
        return QuizResponse(
            questions=questions,
            topic=request.topic,
            totalQuestions=len(questions)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating quiz: {str(e)}")

@router.get("/health")
async def health():
    return {"status": "healthy", "service": "quiz"}
