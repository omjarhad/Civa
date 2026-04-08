import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "./AppSidebar"
import { UserStatusChecker } from "./UserStatusChecker"
import { SubscriptionBanner } from "./SubscriptionBanner"
import { SubscriptionRequiredModal } from "./SubscriptionRequiredModal"
import { useAuth } from "@/hooks/useAuth"
import { useLanguage } from "@/hooks/useLanguage"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { LogOut, User, HelpCircle, MessageSquare, Copy, Settings, CreditCard } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { SettingsDialog } from "./SettingsDialog"

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const { user, isGoogleUser, signOut } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [helpOpen, setHelpOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate("/auth")
  }

  const getUserDisplayName = () => {
    if (isGoogleUser && user?.user_metadata?.name) {
      return user.user_metadata.name
    }
    return user?.email || "User"
  }

  const getUserInitials = () => {
    const name = getUserDisplayName()
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const samplePrompts = [
    {
      category: "ISO Standards Guide",
      prompts: [
        "What are the key requirements of ISO 9001:2015?",
        "How do I implement ISO 27001 in my organization?",
        "What's the difference between ISO 14001 and ISO 45001?",
        "Generate a quality management policy for ISO 9001",
        "Create an information security risk assessment template"
      ]
    },
    {
      category: "Document Specialist",
      prompts: [
        "Create a comprehensive data privacy policy",
        "Generate an employee handbook template",
        "Draft a business continuity plan",
        "Create a vendor management policy",
        "Generate a cybersecurity incident response plan"
      ]
    },
    {
      category: "Audit Agent",
      prompts: [
        "Create an internal audit checklist for ISO 9001",
        "Generate audit findings report template",
        "What are common non-conformities in ISO 27001 audits?",
        "Create a corrective action plan template",
        "Generate management review meeting agenda"
      ]
    },
    {
      category: "Training Agent",
      prompts: [
        "Create a cybersecurity awareness training program",
        "Generate ISO 9001 training materials for employees",
        "Design a compliance training curriculum",
        "Create quality management training slides",
        "Generate safety training assessment questions"
      ]
    },
    {
      category: "Document Vault",
      prompts: [
        "What documents do I have?",
        "Search for ISO requirements in my documents",
        "Analyze my security policies",
        "Compare quality procedures",
        "What compliance standards do I have?"
      ]
    }
  ]

  const copyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt)
    toast({
      title: t('success'),
      description: "Prompt copied to clipboard",
    })
  }

  return (
    <>
      <UserStatusChecker />
      <SubscriptionRequiredModal />
      <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-background via-muted/30 to-background">
        <AppSidebar />
        <SidebarInset className="flex-1">
          <SubscriptionBanner />
          {/* Header */}
          <header className="h-16 flex items-center justify-between px-6 bg-card/50 backdrop-blur-sm border-b sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
              <div className="h-6 w-px bg-border" />
              <h2 className="text-lg font-semibold bg-gradient-primary bg-clip-text text-transparent">
                CIVA
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                {/* Help Button */}
                <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-primary/10 border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground text-sm px-3 py-1.5 h-auto font-medium transition-all duration-200 shadow-sm"
                      title={t('help')}
                    >
                      💡 {t('help')}
                    </Button>
                  </DialogTrigger>
                
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                  <span className="text-sm text-muted-foreground">{t('online')}</span>
                </div>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-primary" />
                        How to Use CIVA - Sample Prompts
                      </DialogTitle>
                      <DialogDescription>
                        Here are some example prompts to help you get started with different CIVA agents. Click any prompt to copy it.
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-6 mt-4">
                      {samplePrompts.map((section, index) => (
                        <div key={index} className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-sm font-medium">
                              {section.category}
                            </Badge>
                          </div>
                          <div className="grid gap-2">
                            {section.prompts.map((prompt, promptIndex) => (
                              <div
                                key={promptIndex}
                                className="group flex items-center justify-between p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer"
                                onClick={() => copyPrompt(prompt)}
                              >
                                <span className="text-sm text-foreground flex-1 pr-2">
                                  {prompt}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    copyPrompt(prompt)
                                  }}
                                >
                                  <Copy className="w-3 h-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                      
                      <div className="mt-6 p-4 rounded-lg bg-primary/10 border border-primary/20">
                        <h4 className="font-medium text-primary mb-2">💡 Pro Tips:</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li>• Be specific about your industry or organization size</li>
                          <li>• Mention relevant ISO standards you're working with</li>
                          <li>• Ask for templates, checklists, or step-by-step guides</li>
                          <li>• Request examples tailored to your specific use case</li>
                          <li>• Upload documents to the Vault for personalized analysis</li>
                        </ul>
                      </div>
                      
                      <div className="mt-4 p-4 rounded-lg bg-muted/20 border border-muted">
                        <h4 className="font-medium text-foreground mb-2">📧 Need More Help?</h4>
                        <p className="text-sm text-muted-foreground mb-2">
                          Can't find what you're looking for? Our support team is here to help!
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Contact:</span>
                          <a 
                            href="mailto:support@CARAgrc.com"
                            className="text-sm text-primary hover:text-primary/80 underline transition-colors"
                          >
                            support@CARAgrc.com
                          </a>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 ml-1"
                            onClick={() => copyPrompt('support@CARAgrc.com')}
                            title="Copy email address"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              {/* Settings Dialog */}
              <SettingsDialog 
                open={settingsOpen} 
                onOpenChange={setSettingsOpen} 
              />
              
              {user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage 
                          src={isGoogleUser ? user.user_metadata?.picture : undefined} 
                          alt={getUserDisplayName()} 
                        />
                        <AvatarFallback>{getUserInitials()}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {getUserDisplayName()}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/subscription')}>
                      <CreditCard className="mr-2 h-4 w-4" />
                      <span>{t('manageSubscription')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
                      <Settings className="mr-2 h-4 w-4" />
                      <span>{t('settings')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>{t('logout')}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
    </>
  )
}