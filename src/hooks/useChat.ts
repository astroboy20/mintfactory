import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface ChatMessage {
  id: string;
  project_id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export function useProjectChats(projectId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["project-chats", projectId],
    queryFn: async () => {
      if (!projectId || !user) return [];

      // Get unique conversations for this project
      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("project_id", projectId)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Group by conversation partner
      const conversations = new Map<string, { partnerId: string; lastMessage: ChatMessage; unreadCount: number }>();
      
      (data as ChatMessage[]).forEach((msg) => {
        const partnerId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
        
        if (!conversations.has(partnerId)) {
          conversations.set(partnerId, {
            partnerId,
            lastMessage: msg,
            unreadCount: msg.receiver_id === user.id && !msg.is_read ? 1 : 0,
          });
        } else {
          const conv = conversations.get(partnerId)!;
          if (msg.receiver_id === user.id && !msg.is_read) {
            conv.unreadCount++;
          }
        }
      });

      return Array.from(conversations.values());
    },
    enabled: !!projectId && !!user,
  });
}

export function useChatMessages(projectId: string | undefined, partnerId: string | undefined) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["chat-messages", projectId, partnerId],
    queryFn: async () => {
      if (!projectId || !partnerId || !user) return [];

      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("project_id", projectId)
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as ChatMessage[];
    },
    enabled: !!projectId && !!partnerId && !!user,
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!projectId || !partnerId || !user) return;

    const channel = supabase
      .channel(`chat-${projectId}-${partnerId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          if (
            (newMessage.sender_id === user.id && newMessage.receiver_id === partnerId) ||
            (newMessage.sender_id === partnerId && newMessage.receiver_id === user.id)
          ) {
            queryClient.invalidateQueries({ queryKey: ["chat-messages", projectId, partnerId] });
            queryClient.invalidateQueries({ queryKey: ["project-chats", projectId] });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, partnerId, user, queryClient]);

  return query;
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      projectId,
      receiverId,
      message,
    }: {
      projectId: string;
      receiverId: string;
      message: string;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("chat_messages")
        .insert({
          project_id: projectId,
          sender_id: user.id,
          receiver_id: receiverId,
          message,
        })
        .select()
        .single();

      if (error) throw error;
      return data as ChatMessage;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["chat-messages", data.project_id] });
      queryClient.invalidateQueries({ queryKey: ["project-chats", data.project_id] });
    },
  });
}

export function useMarkMessagesRead() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      projectId,
      senderId,
    }: {
      projectId: string;
      senderId: string;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("chat_messages")
        .update({ is_read: true })
        .eq("project_id", projectId)
        .eq("sender_id", senderId)
        .eq("receiver_id", user.id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["chat-messages", variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ["project-chats", variables.projectId] });
    },
  });
}
