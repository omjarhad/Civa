import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { 
  BookOpen, 
  FileText, 
  Shield, 
  GraduationCap, 
  Archive,
  ArrowRight,
  CheckCircle,
  Star,
  Users
} from "lucide-react"

const agents = [
  {
    name: "ISO Standards",
    path: "/iso-standard",
    icon: BookOpen,
    description: "Expert guidance on ISO standards and their applications for your business needs",
    features: ["Standard recommendations", "Compliance guidance", "Best practices"],
    color: "from-blue-500 to-blue-600"
  },
  {
    name: "Document First",
    path: "/document-first",
    icon: FileText,
    description: "Generate comprehensive ISO documents tailored to your organization",
    features: ["Auto-generation", "Customizable templates", "Professional formatting"],
    color: "from-green-500 to-green-600"
  },
  {
    name: "Audit",
    path: "/audit",
    icon: Shield,
    description: "Prepare for audits with AI-generated quizzes and assessments",
    features: ["Dynamic questions", "Instant feedback", "Progress tracking"],
    color: "from-purple-500 to-purple-600"
  },
  {
    name: "Training",
    path: "/training",
    icon: GraduationCap,
    description: "Comprehensive training modules for ISO standards mastery",
    features: ["Interactive content", "Certification paths", "Progress analytics"],
    color: "from-yellow-500 to-yellow-600"
  },
  {
    name: "Vault",
    path: "/vault",
    icon: Archive,
    description: "Secure document storage with AI-powered search and chat",
    features: ["Smart search", "AI assistant", "Document management"],
    color: "from-indigo-500 to-indigo-600"
  }
]

const stats = [
  { label: "AI Agents", value: "5", icon: Users },
  { label: "ISO Standards", value: "50+", icon: BookOpen },
  { label: "Document Templates", value: "100+", icon: FileText },
  { label: "Training Modules", value: "25+", icon: GraduationCap }
]

const Index = () => {
  const navigate = useNavigate()
  const { user, loading, signOut } = useAuth()

  // Redirect authenticated users to the dashboard
  useEffect(() => {
    if (!loading && user) {
      navigate("/iso-standard")
    }
  }, [user, loading, navigate])

  // Show loading state while checking authentication or redirecting
  if (loading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto"></div>
          <p className="text-lg text-muted-foreground">
            {user ? "Redirecting to dashboard..." : "Loading..."}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                <Star className="w-4 h-4" />
                CIVA - AI-Powered ISO Compliance Platform
              </div>
              
              <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-hero bg-clip-text text-transparent">
                Welcome to CIVA
              </h1>
              
              <p className="text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                Your comprehensive AI-powered platform for ISO standards compliance, 
                documentation, training, and audit preparation
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <>
                  <Button 
                    onClick={() => navigate("/iso-standard")} 
                    size="xl"
                    variant="gradient"
                    className="text-lg"
                  >
                    Explore
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button 
                    onClick={signOut} 
                    size="xl"
                    variant="outline"
                    className="text-lg"
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    onClick={() => navigate("/auth")} 
                    size="xl"
                    variant="gradient"
                    className="text-lg"
                  >
                    Get Started
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button 
                    onClick={() => navigate("/training")} 
                    size="xl"
                    variant="outline"
                    className="text-lg"
                  >
                    Explore Training
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <Card key={index} className="shadow-medium hover:shadow-strong transition-all duration-300 text-center">
              <CardContent className="p-6">
                <stat.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* AI Agents Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold">AI-Powered Agents</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Five specialized AI agents designed to streamline your ISO compliance journey
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {agents.map((agent, index) => (
            <Card 
              key={agent.name} 
              className="shadow-medium hover:shadow-strong transition-all duration-300 cursor-pointer group"
              onClick={() => navigate(agent.path)}
            >
              <CardHeader className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 bg-gradient-to-r ${agent.color} rounded-xl flex items-center justify-center`}>
                    <agent.icon className="w-6 h-6 text-white" />
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-200" />
                </div>
                
                <div>
                  <CardTitle className="text-xl mb-2">{agent.name}</CardTitle>
                  <CardDescription className="text-base leading-relaxed">
                    {agent.description}
                  </CardDescription>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {agent.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Button 
                  className="w-full group-hover:bg-primary-dark transition-colors"
                  variant="outline"
                >
                  Explore {agent.name}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-muted/30 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold">Why Choose CIVA?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Built for modern organizations seeking efficient ISO compliance
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="shadow-soft text-center">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">AI-Powered Intelligence</h3>
                <p className="text-muted-foreground">
                  Advanced AI agents that understand ISO standards and provide intelligent recommendations
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-soft text-center">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Comprehensive Documentation</h3>
                <p className="text-muted-foreground">
                  Generate, manage, and maintain all your ISO documentation in one centralized platform
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-soft text-center">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Continuous Learning</h3>
                <p className="text-muted-foreground">
                  Stay updated with the latest standards through our comprehensive training modules
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <Card className="shadow-strong bg-gradient-hero text-primary-foreground">
          <CardContent className="p-12 text-center">
            <h2 className="text-4xl font-bold mb-4">Ready to Transform Your ISO Compliance?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of organizations already using CIVA for their ISO management
            </p>
            <Button 
              onClick={() => navigate("/iso-standard")} 
              size="xl"
              variant="secondary"
              className="text-lg"
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;
