import { Router } from 'express';
import { z } from 'zod';
import { db } from '../prisma/db';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { broadcastAppointmentUpdate } from '../ws/socketServer';

const router = Router();

const APPOINTMENT_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'] as const;

const listAppointmentsQuerySchema = z.object({
  status: z.preprocess(
    (v) => (v === '' || v === 'ALL' ? undefined : v),
    z.enum(APPOINTMENT_STATUSES).optional()
  ),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const createAppointmentSchema = z.object({
  serviceId: z.string().trim().min(1, 'serviceId is required'),
  scheduledAt: z
    .string()
    .datetime({ message: 'Must be a future ISO-8601 timestamp' })
    .refine((val) => new Date(val).getTime() > Date.now(), {
      message: 'Must be a future ISO-8601 timestamp',
    }),
  notes: z.string().trim().max(500).optional(),
  staffId: z.string().trim().optional(),
});

const updateAppointmentSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  scheduledAt: z
    .string()
    .datetime({ message: 'Must be a valid ISO-8601 timestamp' })
    .optional(),
  notes: z.string().trim().max(500).optional(),
  staffId: z.string().trim().nullable().optional(),
});

function serializeAppointment(apt: {
  id: string;
  clientId: string;
  serviceId: string;
  staffId: string | null;
  scheduledAt: Date;
  status: string;
  notes: string | null;
  createdAt: Date;
  service?: { id: string; name: string; durationMinutes: number } | null;
  client?: { id: string; fullName: string; email: string } | null;
}) {
  return {
    id: apt.id,
    clientId: apt.clientId,
    serviceId: apt.serviceId,
    staffId: apt.staffId,
    scheduledAt: apt.scheduledAt.toISOString(),
    status: apt.status,
    notes: apt.notes,
    createdAt: apt.createdAt.toISOString(),
    service: apt.service
      ? {
          id: apt.service.id,
          name: apt.service.name,
          durationMinutes: apt.service.durationMinutes,
        }
      : undefined,
    client: apt.client
      ? {
          id: apt.client.id,
          fullName: apt.client.fullName,
          email: apt.client.email,
        }
      : undefined,
  };
}

router.get('/', requireAuth, validate(listAppointmentsQuerySchema, 'query'), async (req, res) => {
  const { status, search, page, limit } = listAppointmentsQuerySchema.parse(req.query);
  const currentUser = req.user!;

  const baseQuery =
    currentUser.role === 'STAFF'
      ? db.orm.public.Appointment
      : db.orm.public.Appointment.where({ clientId: currentUser.userId });

  const rows = await baseQuery.include('service').include('client').all();

  let filtered = rows;
  if (status) {
    filtered = filtered.filter((a) => a.status === status);
  }

  if (search) {
    const term = search.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        (a.notes && a.notes.toLowerCase().includes(term)) ||
        a.service.name.toLowerCase().includes(term) ||
        a.client.fullName.toLowerCase().includes(term) ||
        a.client.email.toLowerCase().includes(term)
    );
  }

  filtered.sort((a, b) => b.scheduledAt.getTime() - a.scheduledAt.getTime());

  const total = filtered.length;
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit).map(serializeAppointment);

  return sendSuccess(res, paginated, 200, { page, limit, total });
});

router.get('/:id', requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const appointment = await db.orm.public.Appointment
    .where({ id })
    .include('service')
    .include('client')
    .first();

  if (!appointment) {
    throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
  }

  if (req.user!.role !== 'STAFF' && appointment.clientId !== req.user!.userId) {
    throw new AppError(403, 'FORBIDDEN', 'You can only view your own appointments');
  }

  return sendSuccess(res, serializeAppointment(appointment));
});

router.post('/', requireAuth, validate(createAppointmentSchema), async (req, res) => {
  const { serviceId, scheduledAt, notes, staffId } = req.body as z.infer<
    typeof createAppointmentSchema
  >;

  const service = await db.orm.public.Service.where({ id: serviceId }).first();
  if (!service || !service.isActive) {
    throw new AppError(404, 'SERVICE_NOT_AVAILABLE', 'Selected service does not exist or is inactive');
  }

  const created = await db.orm.public.Appointment.create({
    clientId: req.user!.userId,
    serviceId,
    staffId: staffId ?? null,
    scheduledAt: new Date(scheduledAt),
    status: 'PENDING',
    notes: notes ?? null,
  });

  const fullAppointment = await db.orm.public.Appointment
    .where({ id: created.id })
    .include('service')
    .include('client')
    .first();

  const message = `Your ${service.name} appointment has been requested (PENDING).`;

  await db.orm.public.Notification.create({
    userId: created.clientId,
    appointmentId: created.id,
    event: 'APPOINTMENT_STATUS_UPDATED',
    message,
    isRead: false,
  });

  broadcastAppointmentUpdate({
    appointmentId: created.id,
    userId: created.clientId,
    status: created.status,
    message,
    timestamp: new Date().toISOString(),
  });

  return sendSuccess(res, serializeAppointment(fullAppointment!), 201);
});

router.patch('/:id', requireAuth, validate(updateAppointmentSchema), async (req, res) => {
  const id = String(req.params.id);
  const existing = await db.orm.public.Appointment
    .where({ id })
    .include('service')
    .first();

  if (!existing) {
    throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
  }

  const isStaff = req.user!.role === 'STAFF';
  const isOwner = existing.clientId === req.user!.userId;

  if (!isStaff && !isOwner) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to update this appointment');
  }

  const updates = req.body as z.infer<typeof updateAppointmentSchema>;

  if (!isStaff && updates.status && updates.status !== 'CANCELLED') {
    throw new AppError(403, 'FORBIDDEN', 'Clients can only cancel their own appointments');
  }

  const payload: Record<string, unknown> = {};
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.scheduledAt !== undefined) payload.scheduledAt = new Date(updates.scheduledAt);
  if (updates.notes !== undefined) payload.notes = updates.notes;
  if (isStaff && updates.staffId !== undefined) payload.staffId = updates.staffId;

  await db.orm.public.Appointment.where({ id }).update(payload);

  const updated = await db.orm.public.Appointment
    .where({ id })
    .include('service')
    .include('client')
    .first();

  const message = `Your ${existing.service.name} appointment is now ${updated!.status}.`;

  await db.orm.public.Notification.create({
    userId: updated!.clientId,
    appointmentId: updated!.id,
    event: 'APPOINTMENT_STATUS_UPDATED',
    message,
    isRead: false,
  });

  broadcastAppointmentUpdate({
    appointmentId: updated!.id,
    userId: updated!.clientId,
    status: updated!.status,
    message,
    timestamp: new Date().toISOString(),
  });

  return sendSuccess(res, serializeAppointment(updated!));
});

router.delete('/:id', requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const existing = await db.orm.public.Appointment.where({ id }).first();

  if (!existing) {
    throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
  }

  if (req.user!.role !== 'STAFF' && existing.clientId !== req.user!.userId) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to delete this appointment');
  }

  await db.orm.public.Appointment.where({ id }).delete();

  broadcastAppointmentUpdate({
    appointmentId: id,
    userId: existing.clientId,
    status: 'CANCELLED',
    message: 'An appointment has been removed.',
    timestamp: new Date().toISOString(),
  });

  return sendSuccess(res, { id, deleted: true });
});

export default router;
