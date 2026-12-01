"use client";

import { useMemo, useState, useTransition } from "react";
import { AlertCircle, Loader2, Mail, MessageCircle, Send } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { sendEmailAction, sendWhatsAppAction } from "@/app/actions/communication";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useMessages } from "@/hooks/useMessages";
import { Message, Student } from "@/lib/types";
import { TimelineFeed, type FeedItem } from "../timeline/TimelineFeed";
import { AGENCY_ID } from "@/lib/agency";

type MessageChannel = "Email" | "WhatsApp";

interface MessagesTabContentProps {
  student: Student;
}

function getEmailDisplayText(message: Message) {
  if (!message.text.startsWith("Subject: ")) {
    return {
      title: "Email message",
      description: message.text,
    };
  }

  const [subjectLine, ...bodyLines] = message.text.split("\n");
  const subject = subjectLine.replace("Subject: ", "").trim();
  const description = bodyLines.join("\n").trim();

  return {
    title: subject ? `Email: ${subject}` : "Email message",
    description: description || message.text,
  };
}

function messageToFeedItem(message: Message): FeedItem {
  const isEmail = message.channel === "Email";
  const emailDisplay = isEmail ? getEmailDisplayText(message) : null;

  return {
    id: message.id,
    title:
      emailDisplay?.title ??
      (message.channel === "WhatsApp" ? "WhatsApp message" : "Message"),
    description: emailDisplay?.description ?? message.text,
    timestamp: message.timestamp,
    author: `${message.senderName} (${message.senderRole})`,
    type: isEmail ? "email" : message.channel === "WhatsApp" ? "whatsapp" : "message",
  };
}

export function MessagesTabContent({ student }: MessagesTabContentProps) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const { isOnline } = useNetworkStatus();
  const [isPending, startTransition] = useTransition();
  const {
    messages,
    loading: messagesLoading,
    sendMessage,
  } = useMessages(student.id);

  const [channel, setChannel] = useState<MessageChannel>("Email");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const feedItems = useMemo(
    () => messages.map(messageToFeedItem),
    [messages]
  );

  const recipient = channel === "Email" ? student.email : student.phone;
  const trimmedSubject = subject.trim();
  const trimmedBody = body.trim();
  const canSend =
    Boolean(trimmedBody) && (channel === "WhatsApp" || Boolean(trimmedSubject));

  const handleDispatch = () => {
    if (!trimmedBody) {
      toast({
        variant: "destructive",
        title: "Message body required",
        description: "Add a message before sending.",
      });
      return;
    }

    if (channel === "Email" && !trimmedSubject) {
      toast({
        variant: "destructive",
        title: "Subject required",
        description: "Email messages need a subject line.",
      });
      return;
    }

    if (channel === "WhatsApp" && !isOnline) {
      toast({
        title: "Action unavailable offline",
        description: "Immediate WhatsApp messages require a live network connection.",
      });
      return;
    }

    startTransition(async () => {
      const senderId = profile?.uid ?? "system";
      const senderName = profile?.fullName ?? "System";
      const senderRole = profile?.role ?? "counselor";
      const agencyId = student.agencyId || profile?.agencyId || AGENCY_ID;

      const result =
        channel === "Email"
          ? await sendEmailAction({
              studentId: student.id,
              agencyId,
              to: student.email,
              subject: trimmedSubject,
              body: trimmedBody,
              senderId,
              senderName,
              senderRole,
            })
          : await sendWhatsAppAction({
              studentId: student.id,
              agencyId,
              phone: student.phone,
              body: trimmedBody,
              senderId,
              senderName,
              senderRole,
            });

      if (!result.success) {
        toast({
          variant: "destructive",
          title: "Message not queued",
          description: result.message,
        });
        return;
      }

      const localText =
        channel === "Email"
          ? `Subject: ${trimmedSubject}\n\n${trimmedBody}`
          : trimmedBody;

      await sendMessage(localText, channel);

      toast({
        title: "Message queued",
        description: result.message,
      });
      setSubject("");
      setBody("");
    });
  };

  if (messagesLoading) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[8px] border border-slate-200 bg-white shadow-sm">
        <Loader2 className="mb-3 h-8 w-8 animate-spin text-blue-600" />
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
          Loading messages
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-[8px] bg-[#F9FAFB]">
      <section className="sticky top-24 z-20 rounded-[8px] border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              New Message
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Send an email or WhatsApp message to {student.name}.
            </p>
          </div>

          <Select
            value={channel}
            onValueChange={(value) => setChannel(value as MessageChannel)}
          >
            <SelectTrigger className="h-10 w-full rounded-[8px] border-slate-200 bg-white text-sm sm:w-[180px]">
              <SelectValue placeholder="Select channel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Email">
                <span className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </span>
              </SelectItem>
              <SelectItem value="WhatsApp">
                <span className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4">
          {channel === "Email" ? (
            <div className="grid gap-2">
              <label
                htmlFor="student-message-subject"
                className="text-xs font-medium text-slate-700"
              >
                Subject
              </label>
              <Input
                id="student-message-subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Application update"
                disabled={isPending}
                className="h-10 rounded-[8px] border-slate-200"
              />
            </div>
          ) : (
            <Alert className="rounded-[8px] border-amber-200 bg-amber-50 text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertTitle className="text-sm font-semibold">
                {isOnline ? "WhatsApp template rule" : "WhatsApp unavailable offline"}
              </AlertTitle>
              <AlertDescription className="text-xs leading-5 text-amber-800">
                {isOnline
                  ? "New outbound WhatsApp conversations outside the 24-hour customer service window require an approved business template."
                  : "Immediate WhatsApp delivery cannot be deferred. Reconnect before sending this message."}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid gap-2">
            <label
              htmlFor="student-message-body"
              className="text-xs font-medium text-slate-700"
            >
              Message
            </label>
            <Textarea
              id="student-message-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder={
                channel === "Email"
                  ? "Write the email body..."
                  : "Write the WhatsApp message..."
              }
              disabled={isPending}
              className="min-h-[120px] resize-none rounded-[8px] border-slate-200"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
            {channel === "Email" ? (
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <MessageCircle className="h-4 w-4 shrink-0 text-slate-400" />
            )}
            <span className="truncate">{recipient || "No recipient on file"}</span>
          </div>

          <Button
            type="button"
            onClick={handleDispatch}
            disabled={isPending || !canSend || !recipient}
            className="h-10 rounded-[8px] bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Send {channel}
          </Button>
        </div>
      </section>

      <TimelineFeed
        title={`Message History (${feedItems.length})`}
        items={feedItems}
        emptyMessage="No messages recorded yet."
      />
    </div>
  );
}
