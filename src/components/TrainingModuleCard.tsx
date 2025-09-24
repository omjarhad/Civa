import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Play, BookOpen, Clock, Star, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface TrainingModule {
  id: string
  title: string
  description: string
  duration: string
  level: string
  progress: number
  lessons: number
  category: string
  rating: number
  enrolled: number
}

interface TrainingModuleCardProps {
  module: TrainingModule
  onStart: (moduleId: string) => void
}

export function TrainingModuleCard({ module, onStart }: TrainingModuleCardProps) {
  const { toast } = useToast()

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Beginner": return "bg-green-500"
      case "Intermediate": return "bg-yellow-500"
      case "Advanced": return "bg-red-500"
      case "Professional": return "bg-purple-500"
      default: return "bg-gray-500"
    }
  }

  const handleStart = () => {
    onStart(module.id)
    toast({
      title: "Module Started",
      description: `Starting ${module.title}`,
    })
  }

  return (
    <Card className="shadow-medium hover:shadow-strong transition-all duration-200">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2 text-foreground">{module.title}</CardTitle>
            <CardDescription className="text-muted-foreground">{module.description}</CardDescription>
          </div>
          <Badge 
            className={`${getLevelColor(module.level)} text-white ml-2 shrink-0`}
          >
            {module.level}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {module.duration}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              {module.lessons} lessons
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-foreground">{module.rating}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground">Progress</span>
            <span className="text-foreground">{module.progress}%</span>
          </div>
          <Progress value={module.progress} />
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {module.enrolled.toLocaleString()} enrolled
          </div>
          <Button 
            onClick={handleStart}
            variant={module.progress > 0 ? "default" : "gradient"}
          >
            {module.progress === 100 ? (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Review
              </>
            ) : module.progress > 0 ? (
              <>
                <Play className="w-4 h-4 mr-2" />
                Continue
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}