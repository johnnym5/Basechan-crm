"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { Message } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

export function useMessages(studentId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const all = await dbOps.getAll<Message>('messages');
      const filtered = all.filter(m => m.studentId === studentId);
      setMessages(filtered.sort((a, b) => a.timestamp - b.timestamp));
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || !profile) return;

    const newMessage: Message = {
      id: crypto.randomUUID(),
      studentId,
      text,
      senderId: profile.uid,
      senderName: profile.name,
      senderType: profile.role === 'student' ? 'Student' : 'Counselor',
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
