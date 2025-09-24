import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, MessageSquare, Clock, TrendingUp } from 'lucide-react';
import { useChatHistory } from '@/hooks/useChatHistory';

export function ChatStats() {
  const { sessions, getTotalDocuments, getRecentSessions } = useChatHistory();

  const totalMessages = sessions.reduce((total, session) => total + session.messages.length, 0);
  const totalSessions = sessions.length;
  const totalDocs = getTotalDocuments();
  const recentSessions = getRecentSessions(7);
  const activeToday = sessions.filter(session => {
    const today = new Date();
    const sessionDate = new Date(session.updatedAt);
    return sessionDate.toDateString() === today.toDateString();
  }).length;

  const stats = [
    {
      title: "Total Chats",
      value: totalSessions,
      icon: MessageSquare,
      color: "blue"
    },
    {
      title: "Documents Created",
      value: totalDocs,
      icon: FileText,
      color: "green"
    },
    {
      title: "Messages Sent",
      value: totalMessages,
      icon: MessageSquare,
      color: "purple"
    },
    {
      title: "Active Today",
      value: activeToday,
      icon: Clock,
      color: "orange"
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: "text-blue-600 bg-blue-100",
      green: "text-green-600 bg-green-100",
      purple: "text-purple-600 bg-purple-100",
      orange: "text-orange-600 bg-orange-100"
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <Card key={stat.title} className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <div className={`p-2 rounded-lg ${getColorClasses(stat.color)}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
