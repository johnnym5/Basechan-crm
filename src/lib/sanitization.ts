import { z } from 'zod';
import DOMPurify from 'isomorphic-dompurify';

/**
 * A helper custom Zod sanitizer that runs the input through DOMPurify to prevent XSS payloads.
 */
export const sanitizedString = z.string().trim().transform((val) => DOMPurify.sanitize(val));
const requiredSanitizedString = (message: string) =>
  z.string().trim().min(1, message).transform((val) => DOMPurify.sanitize(val));

/**
 * Standard schemas for Basechan CRM resources
 */
export const StudentNoteSchema = z.object({
  title: requiredSanitizedString("Title is required"),
  content: requiredSanitizedString("Content is required"),
  studentId: z.string(),
  createdBy: z.string(),
});

export const TaskSchema = z.object({
  title: requiredSanitizedString("Title is required"),
  description: sanitizedString,
  studentId: z.string().optional(),
  assignedTo: z.string(),
  priority: z.enum(['Low', 'Medium', 'High']),
  status: z.enum(['pending', 'completed']).default('pending'),
  dueDate: z.number(),
  createdAt: z.number(),
  updatedAt: z.number()
});
