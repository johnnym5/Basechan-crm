"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { Message, Activity } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { sanitizeString, isRateLimited } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

/**
 * Communication Hub Engine
 * Manages multi-channel transmissions (In-App, WhatsApp, Email).
 */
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

  const sendMessage = async (text: string, channel: Message['channel'] = 'In-App') => {
    if (!text.trim() || !profile) return;

    // Rate Limit Check
    if (isRateLimited(`chat_${profile.uid}`, 15, 60000)) {
      toast({
        variant: "destructive",
        title: "Transmission Throttled",
        description: "Communication frequency limit reached.",
      });
      return;
    }

    const cleanText = sanitizeString(text);
    const now = Date.now();
    const agencyId = profile.agencyId || 'BSI_GLOBAL_DEFAULT';
    const senderName = profile.fullName || "System";

    const newMessage: Message = {
      id: crypto.randomUUID(),
      agencyId,
      text: cleanText,
      senderId: profile.uid,
      senderName,
      senderRole: profile.role,
      type: type,
      channel: channel,
      studentId: type === 'student-staff' ? studentId : undefined,
      status: 'Sent',
      timestamp: now,
      updatedAt: now,
    };

    setMessages(prev => [...prev, newMessage]);
    await dbOps.save('messages', newMessage);

    // Sync with Activity Timeline for Student-Staff communications
    if (type === 'student-staff' && studentId) {
      const activity: Activity = {
        id: crypto.randomUUID(),
        agencyId,
        studentId: studentId,
        type: 'email', // Categorized as communication
        title: `Message Transmitted (${channel})`,
        description: cleanText.slice(0, 100) + (cleanText.length > 100 ? "..." : ""),
        createdBy: senderName,
        createdAt: now
      };
      await dbOps.save('activities', activity);
    }

    return newMessage;
  };

  return {
    messages,
    loading,
    sendMessage,
    refresh: fetchMessages,
  };
}
