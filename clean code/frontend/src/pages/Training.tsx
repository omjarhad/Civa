import { GraduationCap } from "lucide-react"
import { AITrainingQuiz } from "@/components/AITrainingQuiz"

export default function Training() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center flex items-center justify-center gap-2">
        <GraduationCap className="w-8 h-8 text-primary" />
        AI Training Quiz
      </h1>
      <p className="text-center text-muted-foreground">
        Test your knowledge with AI-generated quizzes on any ISO standard or compliance topic
      </p>
      
      <AITrainingQuiz />
    </div>
  )
}