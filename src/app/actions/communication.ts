import { Message } from "@/lib/types";

export interface ActionResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface EmailPayload {
  studentId: string;
  agencyId: string;
  to: string;
  subject: string;
  body: string;
  senderId: string;
  senderName: string;
  senderRole: string;
}

export interface WhatsAppPayload {
  studentId: string;
  agencyId: string;
  phone: string;
  body: string;
  senderId: string;
  senderName: string;
  senderRole: string;
}

function createMessageId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `message_${Date.now()}`;
}

function buildMessageRecord(
  payload: Pick<
    EmailPayload | WhatsAppPayload,
    "studentId" | "agencyId" | "body" | "senderId" | "senderName" | "senderRole"
  >,
  channel: Message["channel"],
  text: string
): Message {
  const now = Date.now();

  return {
    id: createMessageId(),
    agencyId: payload.agencyId,
    studentId: payload.studentId,
    text,
    senderId: payload.senderId,
    senderName: payload.senderName,
    senderRole: payload.senderRole,
    type: "student-staff",
    channel,
    status: "Sent",
    timestamp: now,
    updatedAt: now,
  };
}

export async function sendEmailAction(
  payload: EmailPayload
): Promise<ActionResponse<Message>> {
  if (!payload.to.trim() || !payload.subject.trim() || !payload.body.trim()) {
    return {
      success: false,
      message: "Email requires a recipient, subject, and body.",
      error: "EMAIL_PAYLOAD_INVALID",
    };
  }

  const messageRecord = buildMessageRecord(
    payload,
    "Email",
    `Subject: ${payload.subject.trim()}\n\n${payload.body.trim()}`
  );

  // Future dynamic-hosting integration:
  // await resend.emails.send({
  //   from: "Basechan CRM <noreply@basechan.com>",
  //   to: payload.to,
  //   subject: payload.subject,
  //   html: payload.body,
  // });

  // Future persistence handoff:
  // await dbOps.save("messages", messageRecord);
  // or await firebaseMessageRepository.save(messageRecord);

  return {
    success: true,
    message: "Email queued locally. Resend delivery is not active in static hosting.",
    data: messageRecord,
  };
}

export async function sendWhatsAppAction(
  payload: WhatsAppPayload
): Promise<ActionResponse<Message>> {
  if (!payload.phone.trim() || !payload.body.trim()) {
    return {
      success: false,
      message: "WhatsApp requires a phone number and message body.",
      error: "WHATSAPP_PAYLOAD_INVALID",
    };
  }

  const messageRecord = buildMessageRecord(
    payload,
    "WhatsApp",
    payload.body.trim()
  );

  // Future dynamic-hosting integration:
  // await twilioClient.messages.create({
  //   from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
  //   to: `whatsapp:${payload.phone}`,
  //   body: payload.body,
  // });

  // Future persistence handoff:
  // await dbOps.save("messages", messageRecord);
  // or await firebaseMessageRepository.save(messageRecord);

  return {
    success: true,
    message: "WhatsApp queued locally. Twilio delivery is not active in static hosting.",
    data: messageRecord,
  };
}
