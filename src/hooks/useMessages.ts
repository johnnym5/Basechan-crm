"use client";

import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, onSnapshot, query, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { dbOps } from '@/lib/db';
import type { Message, Activity, Student } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { sanitizeString, isRateLimited } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { getStudentConversation, isSupportedConversationChannel, mergeStudentConversation } from '@/lib/student-portal/conversations';
import { canReadStudent } from '@/lib/security/student-access';

export type SendMessageResult =
  | { success: true; message: Message }
  | { success: false; reason: 'unavailable' | 'rate-limited' | 'persistence-failed' };

/**
 * Communication Hub Engine
 * Manages multi-channel transmissions (In-App, WhatsApp, Email).
 */
export function useMessages(studentId?: string, type: 'student-staff' | 'staff-internal' = 'student-staff') {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile, trustedIdentity } = useAuth();
  const { toast } = useToast();

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      if (!trustedIdentity) {
        setMessages([]);
        return;
      }

      let cachedMessages: Message[] = [];
      let student: Student | undefined;
      if (type === 'student-staff') {
        if (!studentId) {
          setMessages([]);
          return;
        }
        student = await dbOps.getById<Student>('students', studentId);
        if (!student || !canReadStudent(student, trustedIdentity)) {
          setMessages([]);
          return;
        }

        const cached = await dbOps.getAllFromIndex<Message>('messages', 'studentId', studentId);
        cachedMessages = getStudentConversation(cached, studentId, trustedIdentity.agencyId);
        setMessages(cachedMessages);
      } else {
        if (!['admin', 'superadmin', 'accountant', 'finance', 'counselor', 'agent', 'sub-agent', 'operations'].includes(trustedIdentity.role)) {
          setMessages([]);
          return;
        }
        const all = await dbOps.getAll<Message>('messages');
        cachedMessages = all.filter(message => message.type === 'staff-internal' && message.agencyId === trustedIdentity.agencyId)
          .sort((a, b) => a.timestamp - b.timestamp);
        setMessages(cachedMessages);
      }

      if (typeof navigator === 'undefined' || !navigator.onLine) return;

      const constraints = [
        where('agencyId', '==', trustedIdentity.agencyId),
        where('type', '==', type),
      ];
      if (type === 'student-staff' && studentId) constraints.push(where('studentId', '==', studentId));
      const snapshot = await getDocs(query(collection(db, 'messages'), ...constraints));
      const remote = snapshot.docs.map((messageDoc) => {
        const data = messageDoc.data() as Omit<Message, 'id' | 'timestamp' | 'updatedAt'> & {
          timestamp?: number | Timestamp;
          updatedAt?: number | Timestamp;
        };
        return {
          ...data,
          id: messageDoc.id,
          timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toMillis() : typeof data.timestamp === 'number' ? data.timestamp : 0,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : typeof data.updatedAt === 'number' ? data.updatedAt : 0,
        } as Message;
      });

      for (const message of remote) await dbOps.save('messages', message, true);

      if (type === 'student-staff' && studentId) {
        const cached = await dbOps.getAllFromIndex<Message>('messages', 'studentId', studentId);
        setMessages(mergeStudentConversation(cached, remote, studentId, trustedIdentity.agencyId));
      } else {
        const merged = new Map<string, Message>();
        for (const message of cachedMessages) {
          if (message.type === type && message.agencyId === trustedIdentity.agencyId) merged.set(message.id, message);
        }
        for (const message of remote) merged.set(message.id, message);
        setMessages([...merged.values()].sort((a, b) => a.timestamp - b.timestamp));
      }
    } catch (error) {
      console.warn('Remote conversation refresh failed; keeping agency-scoped cached messages.', error);
    } finally {
      setLoading(false);
    }
  }, [studentId, type, trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    const role = trustedIdentity?.role;
    const canSubscribeToStudentThread = role === 'student' || role === 'parent' || role === 'agent' || role === 'sub-agent';
    if (type !== 'student-staff' || !studentId || !trustedIdentity || !canSubscribeToStudentThread) return;

    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void dbOps.getById<Student>('students', studentId).then((student) => {
      if (disposed || !student || !canReadStudent(student, trustedIdentity)) return;
      const threadQuery = query(
        collection(db, 'messages'),
        where('agencyId', '==', trustedIdentity.agencyId),
        where('studentId', '==', studentId),
        where('type', '==', 'student-staff'),
      );
      unsubscribe = onSnapshot(threadQuery, (snapshot) => {
        void (async () => {
          for (const change of snapshot.docChanges()) {
            if (change.type === 'removed') {
              await dbOps.delete('messages', change.doc.id, true);
              continue;
            }
            const data = change.doc.data();
            const message: Message = {
              ...data,
              id: change.doc.id,
              timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toMillis() : typeof data.timestamp === 'number' ? data.timestamp : 0,
              updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : typeof data.updatedAt === 'number' ? data.updatedAt : 0,
            } as Message;
            await dbOps.save('messages', message, true);
          }
          const cached = await dbOps.getAllFromIndex<Message>('messages', 'studentId', studentId);
          if (!disposed) setMessages(mergeStudentConversation(cached, snapshot.docs.map((item) => ({
            ...item.data(),
            id: item.id,
            timestamp: item.data().timestamp instanceof Timestamp ? item.data().timestamp.toMillis() : typeof item.data().timestamp === 'number' ? item.data().timestamp : 0,
            updatedAt: item.data().updatedAt instanceof Timestamp ? item.data().updatedAt.toMillis() : typeof item.data().updatedAt === 'number' ? item.data().updatedAt : 0,
          } as Message)), studentId, trustedIdentity.agencyId));
        })().catch((error) => console.warn('Live conversation update could not be cached:', error));
      }, (error) => {
        console.warn('Live conversation updates unavailable; cached messages remain available.', error);
      });
    }).catch((error) => console.warn('Could not authorize the live conversation listener:', error));

    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, [studentId, type, trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role]);

  useEffect(() => {
    const handleMessageSyncStatus = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string; status: Message['status'] }>).detail;
      if (!detail?.id) return;
      setMessages((current) => current.map((message) => message.id === detail.id
        ? { ...message, status: detail.status }
        : message));
    };
    window.addEventListener('basechan-message-sync-status', handleMessageSyncStatus);
    return () => window.removeEventListener('basechan-message-sync-status', handleMessageSyncStatus);
  }, []);

  const sendMessage = async (text: string, channel: Message['channel'] = 'In-App'): Promise<SendMessageResult> => {
    if (!text.trim() || !isSupportedConversationChannel(channel) || !profile || !trustedIdentity || profile.uid !== trustedIdentity.uid
      || (type === 'student-staff' && !studentId)) {
      return { success: false, reason: 'unavailable' };
    }

    if (type === 'staff-internal'
      && !['admin', 'superadmin', 'accountant', 'finance', 'counselor', 'agent', 'sub-agent', 'operations'].includes(trustedIdentity.role)) {
      return { success: false, reason: 'unavailable' };
    }

    if (type === 'student-staff') {
      const student = await dbOps.getById<Student>('students', studentId!);
      if (!student || !canReadStudent(student, trustedIdentity)) return { success: false, reason: 'unavailable' };
    }

    // Rate Limit Check
    if (isRateLimited(`chat_${profile.uid}`, 15, 60000)) {
      toast({
        variant: "destructive",
        title: "Transmission Throttled",
        description: "Communication frequency limit reached.",
      });
      return { success: false, reason: 'rate-limited' };
    }

    const cleanText = sanitizeString(text);
    const now = Date.now();
    const agencyId = trustedIdentity.agencyId;
    const senderName = profile.fullName || "System";

    const newMessage: Message = {
      id: crypto.randomUUID(),
      agencyId,
      text: cleanText,
      senderId: profile.uid,
      senderName,
      senderRole: trustedIdentity.role,
      type: type,
      channel: channel,
      studentId: type === 'student-staff' ? studentId : undefined,
      status: 'Queued',
      timestamp: now,
      updatedAt: now,
    };

    try {
      await dbOps.save('messages', newMessage);
    } catch (error) {
      console.error('Failed to save message locally:', error);
      toast({
        variant: "destructive",
        title: "Message not sent",
        description: "Your message could not be saved on this device. Please try again.",
      });
      return { success: false, reason: 'persistence-failed' };
    }

      const savedMessage = await dbOps.getById<Message>('messages', newMessage.id) || newMessage;
      setMessages(prev => [...prev.filter((message) => message.id !== savedMessage.id), savedMessage].sort((a, b) => a.timestamp - b.timestamp));

    // Sync with Activity Timeline for Student-Staff communications
    if (type === 'student-staff' && studentId) {
      const activity: Activity = {
        id: crypto.randomUUID(),
        agencyId,
        studentId: studentId,
        type: 'email', // Categorized as communication
        title: `Message Transmitted (${channel})`,
        description: cleanText.slice(0, 100) + (cleanText.length > 100 ? "..." : ""),
        createdBy: trustedIdentity.uid,
        createdAt: now
      };
      try {
        await dbOps.save('activities', activity);
      } catch (error) {
        console.warn('Message saved, but activity entry failed:', error);
      }
    }

    return { success: true, message: newMessage };
  };

  return {
    messages,
    loading,
    sendMessage,
    refresh: fetchMessages,
  };
}
