import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../prisma/db';
import { validate } from '../middleware/validate';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { broadcastAppointmentUpdate } from '../ws/socketServer';

const router = Router();

const paymentWebhookSchema = z.object({
  eventId: z.string().trim().min(1),
  eventType: z.literal('PAYMENT_CONFIRMED'),
  appointmentId: z.string().trim().min(1),
  amount: z.number().nonnegative(),
  currency: z.string().trim().length(3),
  paidAt: z.string().datetime(),
});

function getWebhookSecret(): string {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) {
    throw new Error('WEBHOOK_SECRET environment variable is not configured');
  }
  return secret;
}

router.post('/payment', validate(paymentWebhookSchema), async (req, res) => {
  const signatureHeader = req.headers['x-webhook-signature'];
  if (typeof signatureHeader !== 'string' || !signatureHeader.startsWith('sha256=')) {
    throw new AppError(401, 'INVALID_WEBHOOK_SIGNATURE', 'Missing or malformed X-Webhook-Signature header');
  }

  const rawBody = (req as { rawBody?: Buffer }).rawBody ?? Buffer.from(JSON.stringify(req.body));
  const expectedDigest = crypto
    .createHmac('sha256', getWebhookSecret())
    .update(rawBody)
    .digest('hex');
  const expectedHeader = `sha256=${expectedDigest}`;

  const providedBuf = Buffer.from(signatureHeader, 'utf8');
  const expectedBuf = Buffer.from(expectedHeader, 'utf8');

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    throw new AppError(401, 'INVALID_WEBHOOK_SIGNATURE', 'Webhook HMAC signature verification failed');
  }

  const { eventId, appointmentId, amount, currency } = req.body as z.infer<
    typeof paymentWebhookSchema
  >;

  const appointment = await db.orm.public.Appointment
    .where({ id: appointmentId })
    .include('service')
    .first();

  if (!appointment) {
    throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment referenced by webhook not found');
  }

  if (appointment.status !== 'CONFIRMED') {
    await db.orm.public.Appointment
      .where({ id: appointmentId })
      .update({ status: 'CONFIRMED' });

    const message = `Payment confirmed (${amount} ${currency}). Your ${appointment.service.name} is now CONFIRMED.`;

    await db.orm.public.Notification.create({
      userId: appointment.clientId,
      appointmentId: appointment.id,
      event: 'APPOINTMENT_STATUS_UPDATED',
      message,
      isRead: false,
    });

    broadcastAppointmentUpdate({
      appointmentId: appointment.id,
      userId: appointment.clientId,
      status: 'CONFIRMED',
      message,
      timestamp: new Date().toISOString(),
    });
  }

  return sendSuccess(res, {
    received: true,
    eventId,
    appointmentId,
    status: 'CONFIRMED',
  });
});

export default router;
