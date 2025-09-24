import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Shield, CheckCircle, AlertTriangle, RotateCcw, Target } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { UnifiedChat } from "@/components/UnifiedChat"

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  category: string
}

const auditCategories = [
  { id: "iso9001", name: "ISO 9001 - Quality Management", color: "bg-blue-500" },
  { id: "iso14001", name: "ISO 14001 - Environmental", color: "bg-green-500" },
  { id: "iso27001", name: "ISO 27001 - Information Security", color: "bg-purple-500" },
  { id: "iso45001", name: "ISO 45001 - Health & Safety", color: "bg-red-500" }
]

const sampleQuestions: Question[] = [
  {
    id: "1",
    question: "What is the primary purpose of conducting management reviews in ISO 9001?",
    options: [
      "To identify non-conformities",
      "To ensure the QMS continues to be suitable, adequate, and effective",
      "To train employees",
      "To prepare for external audits"
    ],
    correctAnswer: 1,
    explanation: "Management reviews are conducted to ensure the QMS continues to be suitable, adequate, effective, and aligned with the strategic direction of the organization.",
    category: "ISO 9001"
  },
  {
    id: "2",
    question: "Which of the following is NOT a requirement for documented information in ISO standards?",
    options: [
      "Must be available and suitable for use",
      "Must be adequately protected",
      "Must be reviewed annually by top management",
      "Must be controlled to ensure it remains current"
    ],
    correctAnswer: 2,
    explanation: "While documented information must be controlled and protected, there's no specific requirement for annual review by top management.",
    category: "General"
  }
]

export default function Audit() {
  const [selectedCategory, setSelectedCategory] = useState("")
  const [isQuizActive, setIsQuizActive] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<number[]>([])
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [score, setScore] = useState(0)
  const { toast } = useToast()

  const startQuiz = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setIsQuizActive(true)
    setCurrentQuestion(0)
    setAnswers([])
    setSelectedAnswer(null)
    setShowResult(false)
    setQuizCompleted(false)
    setScore(0)
    
    // Generate AI questions (simulated)
    const generatedQuestions = [...sampleQuestions] // In real app, this would be AI-generated
    setQuestions(generatedQuestions)
    
    toast({
      title: "Quiz Started",
      description: "AI-generated questions loaded successfully",
    })
  }

  const handleAnswer = () => {
    if (selectedAnswer === null) return

    const newAnswers = [...answers, selectedAnswer]
    setAnswers(newAnswers)
    setShowResult(true)

    if (currentQuestion + 1 >= questions.length) {
      // Quiz completed
      const finalScore = newAnswers.reduce((acc, answer, index) => {
        return acc + (answer === questions[index].correctAnswer ? 1 : 0)
      }, 0)
      setScore(finalScore)
      setQuizCompleted(true)
    }
  }

  const nextQuestion = () => {
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    }
  }

  const resetQuiz = () => {
    setIsQuizActive(false)
    setSelectedCategory("")
    setQuestions([])
    setCurrentQuestion(0)
    setAnswers([])
    setSelectedAnswer(null)
    setShowResult(false)
    setQuizCompleted(false)
    setScore(0)
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600"
    if (percentage >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  if (!isQuizActive) {
    return (
      <div className="space-y-6">
        {/* Unified Chat Interface */}
        <UnifiedChat
          agentType="audit"
          agentName="Audit Preparation"
          agentDescription="Prepare for internal and external audits with expert guidance"
          agentIcon={Shield}
          agentColor="bg-purple-500"
        />

        {/* Category Selection */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Select Audit Category
            </CardTitle>
            <CardDescription>
              Choose an ISO standard to start your audit preparation quiz
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {auditCategories.map((category) => (
                <Card
                  key={category.id}
                  className="cursor-pointer hover:shadow-medium transition-all duration-200 border-l-4"
                  style={{ borderLeftColor: category.color.replace('bg-', '') }}
                  onClick={() => startQuiz(category.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 ${category.color} rounded-lg flex items-center justify-center`}>
                        <Shield className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h3 className="font-medium">{category.name}</h3>
                        <p className="text-sm text-muted-foreground">AI-generated questions</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="shadow-soft">
            <CardContent className="p-4 text-center">
              <Shield className="w-8 h-8 text-primary mx-auto mb-2" />
              <h3 className="font-medium mb-1">AI-Generated Questions</h3>
              <p className="text-sm text-muted-foreground">Dynamic questions tailored to your needs</p>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <h3 className="font-medium mb-1">Instant Feedback</h3>
              <p className="text-sm text-muted-foreground">Get explanations for every answer</p>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-4 text-center">
              <Target className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <h3 className="font-medium mb-1">Audit Readiness</h3>
              <p className="text-sm text-muted-foreground">Prepare for real audit scenarios</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (quizCompleted) {
    const percentage = Math.round((score / questions.length) * 100)
    return (
      <div className="space-y-6">
        <Card className="shadow-medium">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Quiz Completed!</CardTitle>
            <CardDescription>Here are your audit preparation results</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="space-y-4">
              <div className={`text-4xl font-bold ${getScoreColor(percentage)}`}>
                {score}/{questions.length}
              </div>
              <div className={`text-2xl ${getScoreColor(percentage)}`}>
                {percentage}%
              </div>
              <Progress value={percentage} className="w-full max-w-md mx-auto" />
            </div>

            <div className="flex items-center justify-center gap-2">
              {percentage >= 80 ? (
                <Badge variant="default" className="bg-green-500">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Audit Ready
                </Badge>
              ) : percentage >= 60 ? (
                <Badge variant="secondary" className="bg-yellow-500 text-white">
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  Needs Improvement
                </Badge>
              ) : (
                <Badge variant="destructive">
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  More Study Required
                </Badge>
              )}
            </div>

            <div className="flex gap-4 justify-center">
              <Button onClick={resetQuiz} variant="outline">
                <RotateCcw className="w-4 h-4 mr-2" />
                Start New Quiz
              </Button>
              <Button onClick={() => startQuiz(selectedCategory)} variant="gradient">
                Retake Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQ = questions[currentQuestion]
  if (!currentQ) return null

  return (
    <div className="space-y-6">
      {/* Progress */}
      <Card className="shadow-soft">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Question {currentQuestion + 1} of {questions.length}</span>
            <Badge variant="outline">{currentQ.category}</Badge>
          </div>
          <Progress value={((currentQuestion + 1) / questions.length) * 100} />
        </CardContent>
      </Card>

      {/* Question */}
      <Card className="shadow-medium">
        <CardHeader>
          <CardTitle className="text-lg">{currentQ.question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={selectedAnswer?.toString()}
            onValueChange={(value) => setSelectedAnswer(parseInt(value))}
            disabled={showResult}
          >
            {currentQ.options.map((option, index) => (
              <div
                key={index}
                className={`flex items-center space-x-2 p-3 rounded-lg border transition-colors ${
                  showResult && index === currentQ.correctAnswer
                    ? "bg-green-50 border-green-200"
                    : showResult && selectedAnswer === index && index !== currentQ.correctAnswer
                    ? "bg-red-50 border-red-200"
                    : "hover:bg-muted/50"
                }`}
              >
                <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                  {option}
                </Label>
                {showResult && index === currentQ.correctAnswer && (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                )}
              </div>
            ))}
          </RadioGroup>

          {showResult && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h4 className="font-medium mb-2">Explanation:</h4>
                <p className="text-sm">{currentQ.explanation}</p>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between">
            <Button variant="outline" onClick={resetQuiz}>
              Exit Quiz
            </Button>
            {!showResult ? (
              <Button 
                onClick={handleAnswer} 
                disabled={selectedAnswer === null}
                variant="gradient"
              >
                Submit Answer
              </Button>
            ) : (
              <Button onClick={nextQuestion} variant="gradient">
                {currentQuestion + 1 >= questions.length ? "View Results" : "Next Question"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}