
"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { Message } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { sanitizeString, isRateLimited } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export function useMessages(studentId?: string, type: 'student-staff' | 'staff-internal' = 'student-staff') {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const { toast } = useToast();

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const all = await dbOps.getAll<Message>('messages');
      const filtered = all.filter(m => {
        if (type === 'student-staff') {
          return m.type === 'student-staff' && m.studentId === studentId;
        } else {
          return m.type === 'staff-internal';
        }
      });
      setMessages(filtered.sort((a, b) => a.timestamp - b.timestamp));
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  }, [studentId, type]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || !profile) return;

    // Rate Limit Check
    if (isRateLimited(`chat_${profile.uid}`, 10, 60000)) {
      toast({
        variant: "destructive",
        title: "Transmission Throttled",
        description: "Communication frequency limit reached. Pause before next transmission.",
      });
      return;
    }

    const cleanText = sanitizeString(text);

    const newMessage: Message = {
      id: crypto.randomUUID(),
      text: cleanText,
      senderId: profile.uid,
      senderName: profile.name,
      senderRole: profile.role,
      type: type,
      studentId: type === 'student-staff' ? studentId : undefined,
      timestamp: Date.now(),
      updatedAt: Date.now(),
    };

    setMessages(prev => [...prev, newMessage]);
    await dbOps.save('messages', newMessage);
    return newMessage;
  };

  return {
    messages,
    loading,
    sendMessage,
    refresh: fetchMessages,
  };
}
