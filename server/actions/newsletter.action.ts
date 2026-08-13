'use server';

import connectToDatabase from '@/server/mongoose';
import Newsletter from '@/server/models/newsletter.model';
import { buildMongoQuery, CommonFilterParams } from '@/lib/mongoQueryBuilder';
import {
  toPlainObject,
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';
import { requireAdmin } from '@/lib/requireAdmin';
import { PaginatedResponse } from '@/types/pagination';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email address');

export async function subscribeToNewsletter(email: string) {
  try {
    const validatedEmail = emailSchema.parse(email.trim().toLowerCase());
    await connectToDatabase();

    const existingSubscriber = await Newsletter.findOne({ email: validatedEmail });

    if (existingSubscriber) {
      if (existingSubscriber.isSubscribed) {
        throw new AppError('This email is already subscribed!', StatusCodes.CONFLICT);
      } else {
        existingSubscriber.isSubscribed = true;
        existingSubscriber.subscribedAt = new Date();
        await existingSubscriber.save();

        return {
          success: true,
          message: 'Welcome back! Your subscription has been re-activated.',
          data: toPlainObject(existingSubscriber),
        };
      }
    }

    const newSubscriber = await Newsletter.create({
      email: validatedEmail,
      isSubscribed: true,
      subscribedAt: new Date(),
    });

    return {
      success: true,
      message: 'Thank you for subscribing! Check your inbox for your 15% OFF promo code.',
      data: toPlainObject(newSubscriber),
    };
  } catch (error) {
    handleServerError(error, 'Failed to subscribe to newsletter');
  }
}

export async function getAllNewsletters(
  filters?: CommonFilterParams & { status?: string },
): Promise<PaginatedResponse<any>> {
  try {
    await requireAdmin();
    await connectToDatabase();

    const { query, page, limit, skip } = buildMongoQuery(filters, ['email']);

    if (filters?.status && filters.status !== 'all') {
      query.isSubscribed = filters.status === 'subscribed';
    }

    const totalCount = await Newsletter.countDocuments(query);
    const subscribers = await Newsletter.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: toPlainObject(subscribers),
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch newsletter subscribers');
  }
}

export async function toggleNewsletterStatus(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const subscriber = await Newsletter.findById(id);

    if (!subscriber) {
      throw new AppError('Subscriber not found', StatusCodes.NOT_FOUND);
    }

    subscriber.isSubscribed = !subscriber.isSubscribed;
    await subscriber.save();

    return toPlainObject(subscriber);
  } catch (error) {
    handleServerError(error, 'Failed to update subscriber status');
  }
}

export async function deleteNewsletter(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const deletedSubscriber = await Newsletter.findByIdAndDelete(id);
    if (!deletedSubscriber) {
      throw new AppError('Subscriber not found', StatusCodes.NOT_FOUND);
    }
    return toPlainObject(deletedSubscriber);
  } catch (error) {
    handleServerError(error, 'Failed to delete subscriber');
  }
}
