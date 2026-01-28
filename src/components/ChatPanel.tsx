import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useProjectChats, useChatMessages, useSendMessage, useMarkMessagesRead } from "@/hooks/useChat";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Send, ArrowLeft, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatPanelProps {
  projectId: string;
  projectFounderId: string;
}

export function ChatPanel({ projectId, projectFounderId }: ChatPanelProps) {
  const { user } = useAuth();
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: chats, isLoading: chatsLoading } = useProjectChats(projectId);
  const { data: messages, isLoading: messagesLoading } = useChatMessages(projectId, selectedPartner ?? undefined);
  const sendMessage = useSendMessage();
  const markRead = useMarkMessagesRead();

  const isFounder = user?.id === projectFounderId;

  // Get partner profiles
  const partnerIds = chats?.map((c) => c.partnerId) ?? [];
  const { data: partnerProfiles } = useQuery({
    queryKey: ["chat-partners", partnerIds],
    queryFn: async () => {
      if (partnerIds.length === 0) return {};
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", partnerIds);
      
      const profileMap: Record<string, { full_name: string | null; avatar_url: string | null }> = {};
      data?.forEach((p) => {
        profileMap[p.id] = { full_name: p.full_name, avatar_url: p.avatar_url };
      });
      return profileMap;
    },
    enabled: partnerIds.length > 0,
  });

  // Mark messages as read when viewing
  useEffect(() => {
    if (selectedPartner && messages && messages.length > 0) {
      const hasUnread = messages.some((m) => m.receiver_id === user?.id && !m.is_read);
      if (hasUnread) {
        markRead.mutate({ projectId, senderId: selectedPartner });
      }
    }
  }, [selectedPartner, messages, user?.id, projectId, markRead]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!messageText.trim() || !selectedPartner) return;
    
    sendMessage.mutate({
      projectId,
      receiverId: selectedPartner,
      message: messageText.trim(),
    });
    setMessageText("");
  };

  const getPartnerName = (partnerId: string) => {
    return partnerProfiles?.[partnerId]?.full_name || "User";
  };

  const getInitials = (name: string) => {
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  // Chat list view
  if (!selectedPartner) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Messages
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chatsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : chats && chats.length > 0 ? (
            <div className="space-y-2">
              {chats.map((chat) => (
                <button
                  key={chat.partnerId}
                  onClick={() => setSelectedPartner(chat.partnerId)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                >
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {getInitials(getPartnerName(chat.partnerId))}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{getPartnerName(chat.partnerId)}</span>
                      {chat.unreadCount > 0 && (
                        <Badge variant="default" className="text-xs">
                          {chat.unreadCount}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {chat.lastMessage.message}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No conversations yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFounder 
                  ? "Testers can message you when they start testing"
                  : "Start a conversation with the project founder"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Chat conversation view
  return (
    <Card className="flex flex-col h-[500px]">
      <CardHeader className="border-b pb-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setSelectedPartner(null)}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-primary/10 text-primary text-sm">
              {getInitials(getPartnerName(selectedPartner))}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium">{getPartnerName(selectedPartner)}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          {messagesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : messages && messages.length > 0 ? (
            <div className="space-y-3">
              {messages.map((msg) => {
                const isOwn = msg.sender_id === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex",
                      isOwn ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[75%] rounded-2xl px-4 py-2",
                        isOwn
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : "bg-muted rounded-bl-sm"
                      )}
                    >
                      <p className="text-sm">{msg.message}</p>
                      <p className={cn(
                        "text-[10px] mt-1",
                        isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
                      )}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Start the conversation</p>
            </div>
          )}
        </ScrollArea>
        <div className="p-4 border-t">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Input
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={!messageText.trim() || sendMessage.isPending}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
