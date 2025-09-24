import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Award, GraduationCap } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface LearningPath {
  id: string
  title: string
  description: string
  modules: string[]
  duration: string
  badge: string
  level: string
}

interface LearningPathCardProps {
  path: LearningPath
  onStart: (pathId: string) => void
}

export function LearningPathCard({ path, onStart }: LearningPathCardProps) {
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
    onStart(path.id)
    toast({
      title: "Learning Path Started",
      description: `Starting ${path.title}`,
    })
  }

  return (
    <Card className="shadow-medium">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg mb-2 text-foreground">{path.title}</CardTitle>
            <CardDescription className="text-muted-foreground">{path.description}</CardDescription>
          </div>
          <Badge className={`${getLevelColor(path.level)} text-white shrink-0`}>
            {path.level}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {path.duration}
          </span>
          <span className="flex items-center gap-1">
            <Award className="w-4 h-4" />
            {path.badge}
          </span>
        </div>

        <div className="space-y-2">
          <h4 className="font-medium text-sm text-foreground">Included Modules:</h4>
          <div className="space-y-1">
            {path.modules.map((module, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-foreground">{module}</span>
              </div>
            ))}
          </div>
        </div>

        <Button className="w-full" variant="gradient" onClick={handleStart}>
          <GraduationCap className="w-4 h-4 mr-2" />
          Start Learning Path
        </Button>
      </CardContent>
    </Card>
  )
}