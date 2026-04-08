import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, Award, Loader2, Brain, ArrowRight, ArrowLeft, BookOpen, Target, Medal, RefreshCw, Timer, Send } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useLoadingMessage } from "@/hooks/useLoadingMessage";
import { aiDocumentGenerator } from "@/services/aiDocumentGenerator";

// Define types for quiz questions and results
interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

interface QuizResult {
  score: number;
  totalQuestions: number;
  percentage: number;
  correctAnswers: number[];
  userAnswers: number[];
}

export function AITrainingQuiz() {
  // State
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizTopic, setQuizTopic] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const { toast } = useToast();

  // Dynamic loading messages for quiz generation
  const quizLoadingMessages = [
    "Thinking...",
    "Analyzing topic requirements...",
    "Creating unique quiz questions...",
    "Almost done! Just a few seconds left...",
    "Finalizing your quiz..."
  ]
  
  const { currentMessage: quizMessage, progress: quizProgress, reset: resetQuizMessage, complete: completeQuizMessage } = useLoadingMessage({
    messages: quizLoadingMessages,
    interval: 2000,
    showProgress: true
  })

  // Format time remaining (mm:ss)
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    
    if (timerActive && timeRemaining > 0) {
      timer = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
    } else if (timerActive && timeRemaining === 0) {
      // Time's up - submit quiz
      setTimerActive(false);
      completeQuiz(userAnswers);
    }
    
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [timerActive, timeRemaining, userAnswers]);

  // Calculate progress
  const progress = questions.length > 0 ? ((currentQuestionIndex + (quizCompleted ? 1 : 0)) / questions.length) * 100 : 0;
  const currentQuestion = questions[currentQuestionIndex];

  // Handlers
  const handleGenerateQuiz = async () => {
    if (!topic.trim()) return;
    
    setIsLoading(true);
    resetQuizMessage();
    setQuizCompleted(false);
    setQuizResult(null);
    setUserAnswers([]);
    setCurrentQuestionIndex(0);
    setQuizTopic(topic);
    setShowResults(false);
    
    try {
      // Generate quiz using the backend API
      const { apiClient } = await import('@/services/api')
      const result = await apiClient.generateQuiz({
        topic: topic,
        numberOfQuestions: 5,
        difficulty: 'intermediate',
        standard: ''
      });
      
      completeQuizMessage();
      setQuestions(result.questions);
      setTimeRemaining(result.questions.length * 60); // 60 seconds per question
      setTimerActive(true);
      
      toast({
        title: "✨ AI Quiz Generated",
        description: `Created a unique AI-powered quiz with ${result.questions.length} questions about ${topic}`,
      });
    } catch (error) {
      console.error('Error generating quiz with AI, using fallback:', error);
      
      // Fallback: Generate questions locally if API fails
      const fallbackQuestions = generateFallbackQuestions(topic);
      setQuestions(fallbackQuestions);
      setTimeRemaining(fallbackQuestions.length * 60);
      setTimerActive(true);
      
      toast({
        title: "📝 Quiz Generated",
        description: `Created a quiz with ${fallbackQuestions.length} questions about ${topic}. (Using local generation - configure OpenAI API for unique AI-generated questions)`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fallback function to generate questions without API
  const generateFallbackQuestions = (topic: string): QuizQuestion[] => {
    const normalizedTopic = topic.toLowerCase().trim();
    const timestamp = Date.now();
    
    // ISO 9001 Questions
    if (normalizedTopic.includes('iso 9001') || normalizedTopic.includes('quality')) {
      return [
        {
          id: `${timestamp}-1`,
          question: "What is the primary focus of ISO 9001?",
          options: ["Environmental management", "Quality management systems", "Information security", "Occupational health"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-2`,
          question: "Which is a key principle of ISO 9001:2015?",
          options: ["Profit maximization", "Customer focus", "Market dominance", "Cost reduction"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-3`,
          question: "What does the PDCA cycle stand for in ISO 9001?",
          options: ["Process, Design, Control, Analyze", "Plan, Do, Check, Act", "Prepare, Document, Certify, Audit", "Plan, Develop, Check, Approve"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-4`,
          question: "What is required for ISO 9001 certification?",
          options: ["Having 100+ employees", "Documented quality management system", "Zero defects guarantee", "Government approval"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-5`,
          question: "ISO 9001 emphasizes which approach?",
          options: ["Individual performance", "Process approach", "Financial approach", "Marketing approach"],
          correctAnswer: 1
        }
      ];
    }
    
    // ISO 27001 Questions
    if (normalizedTopic.includes('iso 27001') || normalizedTopic.includes('information security') || normalizedTopic.includes('27001')) {
      return [
        {
          id: `${timestamp}-1`,
          question: "What is the main focus of ISO 27001?",
          options: ["Quality management", "Information security management", "Environmental management", "Financial management"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-2`,
          question: "What are the three pillars of information security in ISO 27001?",
          options: ["Speed, Quality, Cost", "Confidentiality, Integrity, Availability", "People, Process, Technology", "Plan, Do, Check"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-3`,
          question: "What is the Statement of Applicability (SoA) used for?",
          options: ["Apply for certification", "Document applicable controls", "State company mission", "Define budget"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-4`,
          question: "What is the first step in implementing ISO 27001?",
          options: ["Buy software", "Conduct risk assessment", "Hire consultants", "Get certification"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-5`,
          question: "How often should an ISMS be reviewed?",
          options: ["Never", "Annually", "Regularly (at planned intervals)", "Only when issues occur"],
          correctAnswer: 2
        }
      ];
    }

    // ISO 14001 Questions
    if (normalizedTopic.includes('iso 14001') || normalizedTopic.includes('environmental')) {
      return [
        {
          id: `${timestamp}-1`,
          question: "What is the main focus of ISO 14001?",
          options: ["Quality management", "Information security", "Environmental management", "Health and safety"],
          correctAnswer: 2
        },
        {
          id: `${timestamp}-2`,
          question: "What must organizations identify under ISO 14001?",
          options: ["Competitors", "Environmental aspects", "Market trends", "Customer preferences"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-3`,
          question: "What is a key objective of ISO 14001?",
          options: ["Increase profits", "Reduce environmental impact", "Expand market share", "Improve sales"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-4`,
          question: "ISO 14001 requires organizations to ensure what?",
          options: ["Maximum production", "Compliance with environmental regulations", "Lowest costs", "Fastest delivery"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-5`,
          question: "What approach does ISO 14001 promote?",
          options: ["Reactive", "Proactive and preventive", "Corrective only", "Cost-cutting"],
          correctAnswer: 1
        }
      ];
    }

    // GDPR Questions
    if (normalizedTopic.includes('gdpr') || normalizedTopic.includes('data protection')) {
      return [
        {
          id: `${timestamp}-1`,
          question: "What does GDPR stand for?",
          options: ["General Data Protection Regulation", "Global Data Privacy Rules", "Government Data Protection Rights", "General Database Protection Rules"],
          correctAnswer: 0
        },
        {
          id: `${timestamp}-2`,
          question: "What is a key principle of GDPR?",
          options: ["Data must be kept forever", "Data minimization", "Unlimited data collection", "No user consent needed"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-3`,
          question: "What is the right to erasure also known as?",
          options: ["Right to delete", "Right to be forgotten", "Right to remove", "Right to cancel"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-4`,
          question: "How long do organizations have to report a data breach?",
          options: ["24 hours", "72 hours", "1 week", "1 month"],
          correctAnswer: 1
        },
        {
          id: `${timestamp}-5`,
          question: "What must organizations have for processing personal data?",
          options: ["Nothing required", "Lawful basis", "Permission from government", "Insurance policy"],
          correctAnswer: 1
        }
      ];
    }
    
    // Generic Questions for any topic
    return [
      {
        id: `${timestamp}-1`,
        question: `What is a fundamental principle of ${topic}?`,
        options: ["Continuous improvement", "Cost reduction only", "Speed over quality", "Ignoring regulations"],
        correctAnswer: 0
      },
      {
        id: `${timestamp}-2`,
        question: `Which approach is most important in ${topic}?`,
        options: ["Ad-hoc decisions", "Systematic and documented approach", "Individual preferences", "Trial and error only"],
        correctAnswer: 1
      },
      {
        id: `${timestamp}-3`,
        question: `What is typically required for implementing ${topic}?`,
        options: ["No planning needed", "Management commitment and resources", "Just technology", "Only external consultants"],
        correctAnswer: 1
      },
      {
        id: `${timestamp}-4`,
        question: `How should ${topic} be maintained?`,
        options: ["Set and forget", "Regular monitoring and review", "Only when problems occur", "Annually at most"],
        correctAnswer: 1
      },
      {
        id: `${timestamp}-5`,
        question: `What is essential for success in ${topic}?`,
        options: ["Luck", "Training and awareness", "Expensive software", "More employees"],
        correctAnswer: 1
      }
    ];
  };

  const handleAnswerQuestion = (answerIndex: number) => {
    const newUserAnswers = [...userAnswers];
    newUserAnswers[currentQuestionIndex] = answerIndex;
    setUserAnswers(newUserAnswers);
  };

  const goToNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };
  
  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };
  
  const submitQuiz = () => {
    setTimerActive(false);
    completeQuiz(userAnswers);
  };

  const completeQuiz = (finalAnswers: number[]) => {
    const correctAnswers = questions.map(q => q.correctAnswer);
    const correctCount = finalAnswers.reduce((count, answer, index) => {
      return answer === correctAnswers[index] ? count + 1 : count;
    }, 0);
    
    const result: QuizResult = {
      score: correctCount,
      totalQuestions: questions.length,
      percentage: Math.round((correctCount / questions.length) * 100),
      correctAnswers: correctAnswers,
      userAnswers: finalAnswers
    };
    
    setQuizResult(result);
    setQuizCompleted(true);
    
    toast({
      title: "Quiz Completed",
      description: `You scored ${correctCount}/${questions.length} (${result.percentage}%)`,
    });
  };

  const handleViewResults = () => {
    setShowResults(true);
  };

  const handleTryAgain = () => {
    resetQuiz();
  };

  const handleNewQuiz = () => {
    resetQuiz();
    setTopic('');
  };

  const resetQuiz = () => {
    setQuestions([]);
    setUserAnswers([]);
    setCurrentQuestionIndex(0);
    setQuizCompleted(false);
    setQuizResult(null);
    setQuizTopic('');
    setTimerActive(false);
    setTimeRemaining(0);
    setShowResults(false);
  };


  return (
    <div className="space-y-6">
      {/* Quiz Generator */}
      {!questions.length && !isLoading && (
        <Card className="shadow-lg border-2 border-primary/10">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Brain className="w-7 h-7 text-primary" />
              AI Training Quiz Generator
            </CardTitle>
            <CardDescription className="text-base">
              Test your knowledge with AI-generated quizzes on any ISO standard or compliance topic
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="topic" className="text-base font-medium">Quiz Topic</Label>
              <div className="flex gap-2">
                <Input
                  id="topic"
                  placeholder="Enter a topic (e.g., ISO 27001, Risk Management)"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="flex-1"
                  onKeyPress={(e) => e.key === 'Enter' && handleGenerateQuiz()}
                />
                <Button 
                  onClick={handleGenerateQuiz} 
                  disabled={!topic.trim()} 
                  size="lg"
                  className="gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  Generate Quiz
                </Button>
              </div>
            </div>
            
            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-primary/5 border-none">
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <Target className="w-8 h-8 text-primary mb-2" />
                  <h3 className="font-medium">Specific Standards</h3>
                  <p className="text-sm text-muted-foreground">ISO 9001, ISO 27001, ISO 14001</p>
                </CardContent>
              </Card>
              <Card className="bg-primary/5 border-none">
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <BookOpen className="w-8 h-8 text-primary mb-2" />
                  <h3 className="font-medium">Compliance Topics</h3>
                  <p className="text-sm text-muted-foreground">GDPR, Risk Assessment, Auditing</p>
                </CardContent>
              </Card>
              <Card className="bg-primary/5 border-none">
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <Medal className="w-8 h-8 text-primary mb-2" />
                  <h3 className="font-medium">Best Practices</h3>
                  <p className="text-sm text-muted-foreground">Information Security, Quality Management</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <Card className="shadow-lg border-2 border-primary/10">
          <CardContent className="py-16">
            <div className="flex flex-col items-center justify-center space-y-6">
              <div className="relative">
                <Loader2 className="w-16 h-16 text-primary animate-spin" />
                <Brain className="w-8 h-8 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <div className="text-center space-y-3">
                <p className="text-xl font-medium">{quizMessage}</p>
                <p className="text-muted-foreground">Creating personalized questions about <span className="font-semibold text-primary">{topic}</span></p>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                  <span>
                    {quizProgress < 30 ? "Analyzing topic requirements..." : 
                     quizProgress < 60 ? "Creating unique quiz questions..." : 
                     quizProgress < 85 ? "Almost done! Just a few seconds left..." : 
                     "Finalizing your quiz..."}
                  </span>
                </div>
              </div>
              <Progress value={quizProgress || 30} className="w-64 h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quiz in Progress */}
      {questions.length > 0 && !quizCompleted && !showResults && (
        <Card className="shadow-lg border-2 border-primary/10">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="px-3 py-1 text-base">
                Question {currentQuestionIndex + 1} of {questions.length}
              </Badge>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="px-3 py-1 text-base">
                  Topic: {quizTopic}
                </Badge>
                {timerActive && (
                  <Badge 
                    variant={timeRemaining > 60 ? "outline" : "destructive"} 
                    className="px-3 py-1 text-base flex items-center gap-1"
                  >
                    <Timer className="w-4 h-4" />
                    {formatTime(timeRemaining)}
                  </Badge>
                )}
              </div>
            </div>
            <Progress value={progress} className="h-2 mt-3" />
          </CardHeader>
          <CardContent className="pt-6 pb-8 space-y-8">
            <div className="space-y-6">
              <h3 className="text-xl font-semibold">{currentQuestion?.question}</h3>
              <RadioGroup 
                className="space-y-4" 
                value={userAnswers[currentQuestionIndex]?.toString()}
              >
                {currentQuestion?.options.map((option, index) => (
                  <div 
                    key={index} 
                    className={`flex items-center space-x-3 border rounded-lg p-3 hover:bg-primary/5 transition-colors cursor-pointer ${
                      userAnswers[currentQuestionIndex] === index ? 'border-primary bg-primary/5' : ''
                    }`}
                    onClick={() => handleAnswerQuestion(index)}
                  >
                    <RadioGroupItem
                      value={index.toString()}
                      id={`option-${index}`}
                      checked={userAnswers[currentQuestionIndex] === index}
                    />
                    <Label 
                      htmlFor={`option-${index}`} 
                      className="text-base flex-1 cursor-pointer"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </CardContent>
          <CardFooter className="border-t p-4 flex justify-between">
            <Button 
              variant="outline" 
              onClick={goToPreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </Button>
            <Button 
              variant="default" 
              onClick={submitQuiz}
              className="flex items-center gap-1"
            >
              <Send className="w-4 h-4" /> Submit Quiz
            </Button>
            <Button 
              variant="outline" 
              onClick={goToNextQuestion}
              disabled={currentQuestionIndex === questions.length - 1}
              className="flex items-center gap-1"
            >
              Next <ArrowRight className="w-4 h-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Quiz Results */}
      {quizCompleted && quizResult && (
        <Card className="shadow-lg border-2 border-primary/10">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Award className="w-6 h-6 text-primary" />
              Quiz Results
            </CardTitle>
            <CardDescription className="text-base">
              You completed the quiz on {quizTopic}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Score Summary */}
            <div className="flex flex-col items-center space-y-4 py-6">
              <div className="relative">
                <div className="w-36 h-36 rounded-full border-8 border-primary/10 flex items-center justify-center">
                  <div className="text-5xl font-bold">
                    {quizResult.score}/{quizResult.totalQuestions}
                  </div>
                </div>
                <svg className="absolute top-0 left-0" width="144" height="144" viewBox="0 0 144 144">
                  <circle
                    cx="72"
                    cy="72"
                    r="68"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray="427"
                    strokeDashoffset={427 - (427 * quizResult.percentage) / 100}
                    className="text-primary"
                    transform="rotate(-90 72 72)"
                  />
                </svg>
              </div>
              <div className="text-xl font-medium">
                {quizResult.percentage}% Score
              </div>
              <Badge 
                variant={quizResult.percentage >= 80 ? "default" : quizResult.percentage >= 60 ? "secondary" : "outline"}
                className="px-4 py-1.5 text-base"
              >
                {quizResult.percentage >= 80 ? "Excellent" : quizResult.percentage >= 60 ? "Good" : "Needs Improvement"}
              </Badge>
            </div>

            <Separator />

            {/* Show Question Review Button */}
            {!showResults && (
              <div className="flex justify-center py-2">
                <Button onClick={handleViewResults} size="lg" className="gap-2">
                  Review Questions
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Detailed Results */}
            {showResults && (
              <div className="space-y-6">
                <h3 className="text-xl font-medium flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Question Review
                </h3>
                <div className="space-y-6">
                  {questions.map((question, index) => (
                    <Card key={question.id} className={`border-l-4 ${
                      quizResult.userAnswers[index] === quizResult.correctAnswers[index] 
                        ? 'border-l-green-500' 
                        : 'border-l-red-500'
                    }`}>
                      <CardContent className="p-5 space-y-4">
                        <div className="flex items-start gap-3">
                          {quizResult.userAnswers[index] === quizResult.correctAnswers[index] ? (
                            <CheckCircle className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
                          ) : (
                            <XCircle className="w-6 h-6 text-red-500 mt-1 flex-shrink-0" />
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-lg">{question.question}</p>
                            <div className="mt-4 space-y-2">
                              {question.options.map((option, optIndex) => (
                                <div 
                                  key={optIndex}
                                  className={`px-4 py-2.5 rounded-md border flex items-center ${
                                    optIndex === quizResult.correctAnswers[index]
                                      ? 'bg-green-50 border-green-200 text-green-900 dark:bg-green-900/20 dark:border-green-700 dark:text-green-100'
                                      : optIndex === quizResult.userAnswers[index] && optIndex !== quizResult.correctAnswers[index]
                                        ? 'bg-red-50 border-red-200 text-red-900 dark:bg-red-900/20 dark:border-red-700 dark:text-red-100'
                                        : 'bg-muted/50 border-border text-foreground'
                                  }`}
                                >
                                  <span className="flex-1 font-medium">{option}</span>
                                  {optIndex === quizResult.correctAnswers[index] && (
                                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                                  )}
                                  {optIndex === quizResult.userAnswers[index] && optIndex !== quizResult.correctAnswers[index] && (
                                    <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between border-t p-6">
            <Button variant="outline" onClick={handleTryAgain} size="lg" className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Try Again
            </Button>
            <Button onClick={handleNewQuiz} size="lg" className="gap-2">
              <Brain className="w-4 h-4" />
              New Quiz Topic
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}