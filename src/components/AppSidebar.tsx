import { useState } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { 
  BookOpen, 
  FileText, 
  Shield, 
  GraduationCap, 
  Archive,
  Menu,
  X,
  Lock,
  CreditCard
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useLanguage } from "@/hooks/useLanguage"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function AppSidebar() {
  const { state } = useSidebar()
  const { user } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()
  const currentPath = location.pathname
  const isCollapsed = state === "collapsed"

  // Get user's allowed agents
  const allowedAgents = user?.allowed_agents || []
  const isSuperAdmin = user?.role === 'super_admin'

  // Translated agent data
  const allAgents = [
    { 
      id: "iso_standards",
      title: t('isoStandards'), 
      url: "/iso-standard", 
      icon: BookOpen,
      description: t('guideForISOStandards')
    },
    { 
      id: "document_first",
      title: t('generateDocument'), 
      url: "/document-first", 
      icon: FileText,
      description: t('createISODocuments')
    },
    { 
      id: "audit_buddy",
      title: "Audit Buddy", 
      url: "/audit", 
      icon: Shield,
      description: t('prepareForAudits')
    },
    { 
      id: "training",
      title: t('training'), 
      url: "/training", 
      icon: GraduationCap,
      description: t('isoTrainingModules')
    },
    { 
      id: "vault",
      title: "Vault", 
      url: "/vault", 
      icon: Archive,
      description: t('documentStorageChat')
    },
  ]

  const isActive = (path: string) => currentPath === path
  
  const getNavCls = (agent: typeof allAgents[0]) => {
    const hasAccess = isSuperAdmin || allowedAgents.includes(agent.id)
    const active = isActive(agent.url)
    
    if (!hasAccess) {
      return "opacity-50 cursor-not-allowed bg-muted/30"
    }
    
    return active 
      ? "bg-gradient-primary text-white shadow-soft font-medium" 
      : "hover:bg-muted/50 hover:shadow-soft transition-all duration-200 text-foreground"
  }

  const handleAgentClick = (e: React.MouseEvent, agent: typeof allAgents[0]) => {
    const hasAccess = isSuperAdmin || allowedAgents.includes(agent.id)
    if (!hasAccess) {
      e.preventDefault()
    }
  }

  return (
    <Sidebar
      className="border-r bg-card/50 backdrop-blur-sm"
      collapsible="icon"
    >
      <SidebarContent>
        {/* Header */}
        <div className={`px-4 py-6 border-b ${isCollapsed ? "px-2" : ""}`}>
          {!isCollapsed ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">C</span>
              </div>
              <h1 className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                CIVA
              </h1>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">C</span>
              </div>
            </div>
          )}
        </div>

        <SidebarGroup className="flex-1">
          <SidebarGroupLabel className={isCollapsed ? "sr-only" : ""}>
            AI Agents
          </SidebarGroupLabel>
          
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {allAgents.map((agent) => {
                const hasAccess = isSuperAdmin || allowedAgents.includes(agent.id)
                
                return (
                  <SidebarMenuItem key={agent.title}>
                    <SidebarMenuButton asChild className="h-auto p-3">
                      <NavLink 
                        to={hasAccess ? agent.url : "#"} 
                        end 
                        className={getNavCls(agent)}
                        title={isCollapsed ? agent.title : undefined}
                        onClick={(e) => handleAgentClick(e, agent)}
                      >
                        <div className="relative">
                          <agent.icon className={`${isCollapsed ? "h-5 w-5" : "h-4 w-4"} shrink-0`} />
                          {!hasAccess && !isCollapsed && (
                            <Lock className="absolute -top-1 -right-1 h-3 w-3 text-red-500" />
                          )}
                        </div>
                        {!isCollapsed && (
                          <div className="flex flex-col flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground leading-tight whitespace-normal break-words">
                                {agent.title}
                              </span>
                              {!hasAccess && (
                                <Lock className="h-3 w-3 text-red-500 shrink-0" />
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground/80 leading-relaxed whitespace-normal break-words">
                              {hasAccess ? agent.description : t('accessRestricted')}
                            </span>
                          </div>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Subscription Link */}
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild className="h-auto p-3">
                  <NavLink 
                    to="/subscription"
                    className={({ isActive }) =>
                      isActive 
                        ? "bg-gradient-primary text-white shadow-soft font-medium" 
                        : "hover:bg-muted/50 hover:shadow-soft transition-all duration-200 text-foreground"
                    }
                    title={isCollapsed ? t('manageSubscription') : undefined}
                  >
                    <CreditCard className={`${isCollapsed ? "h-5 w-5" : "h-4 w-4"} shrink-0`} />
                    {!isCollapsed && (
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-medium text-foreground leading-tight">
                          {t('manageSubscription')}
                        </span>
                        <span className="text-xs text-muted-foreground/80 leading-relaxed">
                          {t('viewPlansAndBilling')}
                        </span>
                      </div>
                    )}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Footer */}
        <div className={`px-4 py-4 border-t text-center ${isCollapsed ? "px-2" : ""}`}>
          {!isCollapsed ? (
            <p className="text-xs text-muted-foreground">
              CIVA Platform
            </p>
          ) : (
            <div className="w-2 h-2 bg-primary rounded-full mx-auto"></div>
          )}
        </div>
      </SidebarContent>
    </Sidebar>
  )
}