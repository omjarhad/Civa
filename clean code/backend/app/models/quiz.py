from pydantic import BaseModel
from typing import List

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correctAnswer: int
    explanation: str

class QuizRequest(BaseModel):
    topic: str
    numberOfQuestions: int = 10
    difficulty: str = "intermediate"
    standard: str = ""

class QuizResponse(BaseModel):
    questions: List[QuizQuestion]
    topic: str
    totalQuestions: int
