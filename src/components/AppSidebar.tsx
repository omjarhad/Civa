import { useState } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { 
  BookOpen, 
  FileText, 
  Shield, 
  GraduationCap, 
  Archive,
  Menu,
  X
} from "lucide-react"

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

const agents = [
  { 
    title: "ISO Standards", 
    url: "/iso-standard", 
    icon: BookOpen,
    description: "Guide for ISO standards and their applications"
  },
  { 
    title: "Document First", 
    url: "/document-first", 
    icon: FileText,
    description: "Create ISO standard documents"
  },
  { 
    title: "Audit", 
    url: "/audit", 
    icon: Shield,
    description: "Prepare for internal and external audits"
  },
  { 
    title: "Training", 
    url: "/training", 
    icon: GraduationCap,
    description: "ISO standards training modules"
  },
  { 
    title: "Vault", 
    url: "/vault", 
    icon: Archive,
    description: "Document storage and AI-powered chat"
  },
]

export function AppSidebar() {
  const { state } = useSidebar()
  const location = useLocation()
  const currentPath = location.pathname
  const isCollapsed = state === "collapsed"

  const isActive = (path: string) => currentPath === path
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive 
      ? "bg-gradient-primary text-white shadow-soft font-medium" 
      : "hover:bg-muted/50 hover:shadow-soft transition-all duration-200 text-foreground"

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
              {agents.map((agent) => (
                <SidebarMenuItem key={agent.title}>
                  <SidebarMenuButton asChild className="h-auto p-3">
                    <NavLink 
                      to={agent.url} 
                      end 
                      className={getNavCls}
                      title={isCollapsed ? agent.title : undefined}
                    >
                      <agent.icon className={`${isCollapsed ? "h-5 w-5" : "h-4 w-4"} shrink-0`} />
                      {!isCollapsed && (
                        <div className="flex flex-col flex-1 min-w-0">
                          <span className="font-medium text-foreground leading-tight whitespace-normal break-words">{agent.title}</span>
                          <span className="text-xs text-muted-foreground/80 leading-relaxed whitespace-normal break-words">
                            {agent.description}
                          </span>
                        </div>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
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