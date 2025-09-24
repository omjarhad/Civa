import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  History, 
  Plus, 
  Search, 
  Trash2, 
  Download, 
  Upload, 
  MessageSquare, 
  FileText,
  MoreVertical,
  Edit2,
  Clock,
  Calendar
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useChatHistory, ChatSession } from '@/hooks/useChatHistory';
import { useToast } from "@/hooks/use-toast";

interface ChatHistorySidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function ChatHistorySidebar({ isOpen, onToggle }: ChatHistorySidebarProps) {
  const { toast } = useToast();
  const {
    currentSession,
    sessions,
    createNewSession,
    loadSession,
    deleteSession,
    updateSessionTitle,
    clearAllHistory,
    exportHistory,
    importHistory,
    getTotalDocuments,
    getRecentSessions,
    searchMessages
  } = useChatHistory();

  const [searchQuery, setSearchQuery] = useState('');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'recent' | 'with-docs'>('recent');

  const handleNewChat = () => {
    // Only create a new session if current session has messages
    if (currentSession && currentSession.messages.length > 0) {
      createNewSession();
      toast({
        title: "New Chat Started",
        description: "Created a new chat session.",
      });
    } else {
      toast({
        title: "Current Chat Empty",
        description: "Start a conversation in the current chat first.",
        variant: "default"
      });
    }
  };

  const handleSessionClick = (sessionId: string) => {
    loadSession(sessionId);
    toast({
      title: "Chat Loaded",
      description: "Switched to selected chat session.",
    });
  };

  const handleDeleteSession = (sessionId: string, sessionTitle: string) => {
    deleteSession(sessionId);
    toast({
      title: "Chat Deleted",
      description: `Deleted "${sessionTitle}" chat session.`,
    });
  };

  const handleEditTitle = (session: ChatSession) => {
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const handleSaveTitle = () => {
    if (editingSessionId && editTitle.trim()) {
      updateSessionTitle(editingSessionId, editTitle.trim());
      setEditingSessionId(null);
      setEditTitle('');
      toast({
        title: "Title Updated",
        description: "Chat title has been updated.",
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingSessionId(null);
    setEditTitle('');
  };

  const handleExportHistory = () => {
    exportHistory();
    toast({
      title: "History Exported",
      description: "Chat history has been downloaded as JSON file.",
    });
  };

  const handleImportHistory = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          importHistory(data);
          toast({
            title: "History Imported",
            description: "Chat history has been imported successfully.",
          });
        } catch (error) {
          toast({
            title: "Import Failed",
            description: "Failed to import chat history. Please check the file format.",
            variant: "destructive"
          });
        }
      };
      reader.readAsText(file);
    }
    // Reset input
    event.target.value = '';
  };

  const handleClearAllHistory = () => {
    clearAllHistory();
    toast({
      title: "History Cleared",
      description: "All chat history has been cleared.",
    });
  };

  const getFilteredSessions = () => {
    let filteredSessions = sessions;

    // Apply search filter
    if (searchQuery.trim()) {
      const searchResults = searchMessages(searchQuery);
      const sessionIds = new Set(searchResults.map(msg => 
        sessions.find(s => s.messages.some(m => m.id === msg.id))?.id
      ).filter(Boolean));
      
      filteredSessions = sessions.filter(s => sessionIds.has(s.id));
    }

    // Apply mode filter
    switch (filterMode) {
      case 'recent':
        return getRecentSessions(10);
      case 'with-docs':
        return filteredSessions.filter(s => s.documentCount > 0);
      default:
        return filteredSessions;
    }
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diffTime = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return d.toLocaleDateString();
    }
  };

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={onToggle}
        className="fixed left-4 top-4 z-50"
      >
        <History className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <div className="fixed left-0 top-0 h-full w-80 bg-background border-r z-40 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <History className="w-5 h-5" />
            Chat History
          </h2>
          <Button variant="ghost" size="sm" onClick={onToggle}>
            ×
          </Button>
        </div>

        {/* New Chat Button */}
        <Button onClick={handleNewChat} className="w-full mb-3">
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1">
          {[
            { key: 'recent', label: 'Recent', icon: Clock },
            { key: 'all', label: 'All', icon: MessageSquare },
            { key: 'with-docs', label: 'Documents', icon: FileText }
          ].map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              variant={filterMode === key ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setFilterMode(key as any)}
              className="flex-1"
            >
              <Icon className="w-3 h-3 mr-1" />
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div className="p-4 border-b">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="text-center">
            <div className="font-semibold">{sessions.length}</div>
            <div className="text-muted-foreground">Chats</div>
          </div>
          <div className="text-center">
            <div className="font-semibold">{getTotalDocuments()}</div>
            <div className="text-muted-foreground">Documents</div>
          </div>
        </div>
      </div>

      {/* Session List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {getFilteredSessions().map((session) => (
            <Card
              key={session.id}
              className={`mb-2 cursor-pointer transition-colors hover:bg-muted/50 ${
                currentSession?.id === session.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => handleSessionClick(session.id)}
            >
              <CardContent className="p-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    {editingSessionId === session.id ? (
                      <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                        <Input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveTitle();
                            if (e.key === 'Escape') handleCancelEdit();
                          }}
                          className="text-sm"
                          autoFocus
                        />
                        <div className="flex gap-1">
                          <Button size="sm" onClick={handleSaveTitle}>Save</Button>
                          <Button size="sm" variant="ghost" onClick={handleCancelEdit}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="font-medium truncate">{session.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">
                            {formatDate(session.updatedAt)}
                          </span>
                          {session.documentCount > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              {session.documentCount} docs
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 truncate">
                          {session.messages.length} messages
                        </p>
                      </>
                    )}
                  </div>

                  {editingSessionId !== session.id && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleEditTitle(session)}>
                          <Edit2 className="w-3 h-3 mr-2" />
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem 
                              onSelect={(e) => e.preventDefault()}
                              className="text-destructive"
                            >
                              <Trash2 className="w-3 h-3 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Chat</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{session.title}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteSession(session.id, session.title)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {getFilteredSessions().length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No conversations found</p>
              {searchQuery && (
                <p className="text-sm mt-1">Try a different search term</p>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer Actions */}
      <div className="p-4 border-t space-y-2">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportHistory} className="flex-1">
            <Download className="w-3 h-3 mr-1" />
            Export
          </Button>
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <label htmlFor="import-history" className="cursor-pointer">
              <Upload className="w-3 h-3 mr-1" />
              Import
            </label>
          </Button>
          <input
            id="import-history"
            type="file"
            accept=".json"
            onChange={handleImportHistory}
            className="hidden"
          />
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full text-destructive">
              <Trash2 className="w-3 h-3 mr-1" />
              Clear All History
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear All History</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete all chat history? This will remove all conversations and generated documents. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleClearAllHistory}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Clear All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
