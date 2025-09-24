import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GraduationCap, BookOpen, Clock, Users, Award } from "lucide-react"
import { TrainingModuleCard } from "@/components/TrainingModuleCard"
import { LearningPathCard } from "@/components/LearningPathCard"
import { useLocalStorage } from "@/hooks/useLocalStorage"
import { useToast } from "@/hooks/use-toast"
import { UnifiedChat } from "@/components/UnifiedChat"

const trainingModules = [
  {
    id: "iso9001-basics",
    title: "ISO 9001 Fundamentals",
    description: "Learn the basics of Quality Management Systems",
    duration: "2 hours",
    level: "Beginner",
    progress: 0,
    lessons: 8,
    category: "Quality Management",
    rating: 4.8,
    enrolled: 1247
  },
  {
    id: "iso14001-implementation",
    title: "ISO 14001 Implementation",
    description: "Environmental Management System implementation guide",
    duration: "3 hours",
    level: "Intermediate",
    progress: 60,
    lessons: 12,
    category: "Environmental",
    rating: 4.9,
    enrolled: 892
  },
  {
    id: "iso27001-security",
    title: "ISO 27001 Information Security",
    description: "Comprehensive security management training",
    duration: "4 hours",
    level: "Advanced",
    progress: 25,
    lessons: 15,
    category: "Security",
    rating: 4.7,
    enrolled: 654
  },
  {
    id: "audit-techniques",
    title: "Internal Audit Techniques",
    description: "Master the art of conducting effective internal audits",
    duration: "2.5 hours",
    level: "Intermediate",
    progress: 100,
    lessons: 10,
    category: "Auditing",
    rating: 4.9,
    enrolled: 1108
  }
]

const learningPaths = [
  {
    id: "quality-manager",
    title: "Quality Manager Certification Path",
    description: "Complete certification path for quality management professionals",
    modules: ["ISO 9001 Fundamentals", "Advanced QMS", "Audit Techniques", "Leadership in Quality"],
    duration: "12 hours",
    badge: "Quality Manager",
    level: "Professional"
  },
  {
    id: "environmental-specialist",
    title: "Environmental Management Specialist",
    description: "Become an expert in environmental management systems",
    modules: ["ISO 14001 Basics", "Environmental Impact Assessment", "Compliance Management"],
    duration: "10 hours",
    badge: "Environmental Specialist",
    level: "Professional"
  }
]

export default function Training() {
  const { toast } = useToast()
  const [selectedModule, setSelectedModule] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("modules")
  const [moduleProgress, setModuleProgress] = useLocalStorage<Record<string, number>>('training-progress', {})

  const startModule = (moduleId: string) => {
    setSelectedModule(moduleId)
    const module = trainingModules.find(m => m.id === moduleId)
    if (module && moduleProgress[moduleId] === undefined) {
      setModuleProgress(prev => ({ ...prev, [moduleId]: 0 }))
    }
    setActiveTab("chat")
  }

  const startLearningPath = (pathId: string) => {
    const path = learningPaths.find(p => p.id === pathId)
    if (path) {
      toast({
        title: "Learning Path Started",
        description: `Started ${path.title} certification path`,
      })
      setActiveTab("modules")
    }
  }

  // Update module progress from localStorage
  const updatedModules = trainingModules.map(module => ({
    ...module,
    progress: moduleProgress[module.id] || module.progress
  }))

  return (
    <div className="space-y-6">
      {/* Unified Chat Interface */}
      <UnifiedChat
        agentType="training"
        agentName="ISO Training Center"
        agentDescription="Comprehensive training modules for ISO standards mastery"
        agentIcon={GraduationCap}
        agentColor="bg-orange-500"
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <BookOpen className="w-8 h-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">24</div>
            <p className="text-sm text-muted-foreground">Training Modules</p>
          </CardContent>
        </Card>
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">45h</div>
            <p className="text-sm text-muted-foreground">Total Content</p>
          </CardContent>
        </Card>
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">5.2k</div>
            <p className="text-sm text-muted-foreground">Active Learners</p>
          </CardContent>
        </Card>
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <Award className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">12</div>
            <p className="text-sm text-muted-foreground">Certifications</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="modules">Training Modules</TabsTrigger>
          <TabsTrigger value="paths">Learning Paths</TabsTrigger>
          <TabsTrigger value="chat">AI Training Assistant</TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {updatedModules.map((module) => (
              <TrainingModuleCard 
                key={module.id} 
                module={module} 
                onStart={startModule}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="paths" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {learningPaths.map((path) => (
              <LearningPathCard 
                key={path.id} 
                path={path} 
                onStart={startLearningPath}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="chat" className="space-y-4">
          <div className="text-center text-muted-foreground mb-4">
            <p>Use the training assistant above to ask questions about ISO training, competence requirements, or specific modules.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}