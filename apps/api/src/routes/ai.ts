import { Router } from 'express';
import { z } from 'zod';
import { db } from '../prisma/db';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AppError, sendSuccess } from '../utils/apiResponse';

const router = Router();

const suggestSlotSchema = z.object({
  serviceId: z.string().trim().min(1, 'serviceId is required'),
  preferredTimeOfDay: z.enum(['MORNING', 'AFTERNOON', 'EVENING']).default('MORNING'),
  userNotes: z.string().trim().max(300).optional(),
});

const TIME_WINDOWS: Record<'MORNING' | 'AFTERNOON' | 'EVENING', number[]> = {
  MORNING: [9, 10, 11],
  AFTERNOON: [14, 15, 16],
  EVENING: [17, 18, 19],
};

router.post('/suggest-slot', requireAuth, validate(suggestSlotSchema), async (req, res) => {
  const { serviceId, preferredTimeOfDay, userNotes } = req.body as z.infer<
    typeof suggestSlotSchema
  >;

  const service = await db.orm.public.Service.where({ id: serviceId }).first();
  if (!service || !service.isActive) {
    throw new AppError(404, 'SERVICE_NOT_AVAILABLE', 'Selected service does not exist or is inactive');
  }

  const existingAppointments = await db.orm.public.Appointment
    .where({ serviceId })
    .all();

  const busyTimestamps = new Set(
    existingAppointments
      .filter((a) => a.status !== 'CANCELLED')
      .map((a) => a.scheduledAt.toISOString().slice(0, 13))
  );

  const candidateHours = TIME_WINDOWS[preferredTimeOfDay];
  const suggestions: Array<{
    scheduledAt: string;
    confidence: number;
    reason: string;
  }> = [];

  const now = new Date();
  for (let dayOffset = 1; dayOffset <= 7 && suggestions.length < 3; dayOffset++) {
    const baseDate = new Date(now);
    baseDate.setUTCDate(now.getUTCDate() + dayOffset);

    // Skip Sunday (0)
    if (baseDate.getUTCDay() === 0) continue;

    for (const hour of candidateHours) {
      if (suggestions.length >= 3) break;
      const slot = new Date(baseDate);
      slot.setUTCHours(hour, 0, 0, 0);
      const key = slot.toISOString().slice(0, 13);

      if (!busyTimestamps.has(key)) {
        const hasTuesdayHint =
          userNotes?.toLowerCase().includes('tuesday') && slot.getUTCDay() === 2;
        suggestions.push({
          scheduledAt: slot.toISOString(),
          confidence: hasTuesdayHint ? 0.95 : suggestions.length === 0 ? 0.92 : 0.85,
          reason: hasTuesdayHint
            ? `Matches ${preferredTimeOfDay.toLowerCase()} preference and Tuesday note with an open ${service.durationMinutes}-min slot.`
            : `Matches ${preferredTimeOfDay.toLowerCase()} preference with an open ${service.durationMinutes}-min slot for ${service.name}.`,
        });
      }
    }
  }

  return sendSuccess(res, {
    suggestions,
    disclaimer:
      'AI-generated suggestion based on open slots; final booking requires user confirmation.',
  });
});

export default router;
