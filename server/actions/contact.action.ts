'use server';

import connectToDatabase from '@/server/mongoose';
import ContactMessage from '@/server/models/contactMessage.model';
import {
  toPlainObject,
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';
import { requireAdmin } from '@/lib/requireAdmin';
import { buildMongoQuery, CommonFilterParams } from '@/lib/mongoQueryBuilder';
import { PaginatedResponse } from '@/types/pagination';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Subject must be at least 3 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export interface ContactMessageFilterParams extends CommonFilterParams {
  status?: 'all' | 'read' | 'unread';
}

export async function submitContactMessage(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  try {
    const validated = contactSchema.parse(data);
    await connectToDatabase();

    const newMessage = await ContactMessage.create({
      name: validated.name.trim(),
      email: validated.email.trim().toLowerCase(),
      subject: validated.subject.trim(),
      message: validated.message.trim(),
    });

    return {
      success: true,
      message:
        "Thank you for reaching out! We'll get back to you within 24 hours.",
      data: toPlainObject(newMessage),
    };
  } catch (error) {
    handleServerError(error, 'Failed to submit contact message');
  }
}

export async function getAllContactMessages(
  filters?: ContactMessageFilterParams,
): Promise<PaginatedResponse<any>> {
  try {
    await requireAdmin();
    await connectToDatabase();

    const { query, page, limit, skip } = buildMongoQuery(filters, [
      'name',
      'email',
      'subject',
      'message',
    ]);

    if (filters?.status === 'read') {
      query.isRead = true;
    } else if (filters?.status === 'unread') {
      query.isRead = false;
    }

    const totalCount = await ContactMessage.countDocuments(query);
    const messages = await ContactMessage.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: toPlainObject(messages),
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch contact messages');
  }
}

export async function markContactMessageRead(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const msg = await ContactMessage.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true },
    );
    if (!msg) throw new AppError('Message not found', StatusCodes.NOT_FOUND);
    return toPlainObject(msg);
  } catch (error) {
    handleServerError(error, 'Failed to mark message as read');
  }
}

export async function deleteContactMessage(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const deleted = await ContactMessage.findByIdAndDelete(id);
    if (!deleted) throw new AppError('Message not found', StatusCodes.NOT_FOUND);
    return toPlainObject(deleted);
  } catch (error) {
    handleServerError(error, 'Failed to delete contact message');
  }
}
