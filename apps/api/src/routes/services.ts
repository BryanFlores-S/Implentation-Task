import { Router } from 'express';
import { z } from 'zod';
import { db } from '../prisma/db';
import { requireAuth, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AppError, sendSuccess } from '../utils/apiResponse';

const router = Router();

const listServicesQuerySchema = z.object({
  search: z.string().trim().optional(),
  isActive: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const createServiceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(500),
  durationMinutes: z.coerce.number().int().min(5).max(480),
  price: z.coerce.number().min(0).max(10000).default(0),
  isActive: z.boolean().optional().default(true),
});

const updateServiceSchema = createServiceSchema.partial();

router.get('/', validate(listServicesQuerySchema, 'query'), async (req, res) => {
  const { search, isActive, page, limit } = listServicesQuerySchema.parse(req.query);

  const allServices = await db.orm.public.Service.all();
  let filtered = allServices;

  if (typeof isActive === 'boolean') {
    filtered = filtered.filter((s) => s.isActive === isActive);
  }

  if (search) {
    const term = search.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.name.toLowerCase().includes(term) ||
        s.description.toLowerCase().includes(term)
    );
  }

  filtered.sort((a, b) => a.name.localeCompare(b.name));

  const total = filtered.length;
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit).map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    durationMinutes: s.durationMinutes,
    price: s.price,
    isActive: s.isActive,
  }));

  return sendSuccess(res, paginated, 200, { page, limit, total });
});

router.get('/:id', async (req, res) => {
  const service = await db.orm.public.Service.where({ id: String(req.params.id) }).first();
  if (!service) {
    throw new AppError(404, 'SERVICE_NOT_FOUND', 'Service not found');
  }
  return sendSuccess(res, {
    id: service.id,
    name: service.name,
    description: service.description,
    durationMinutes: service.durationMinutes,
    price: service.price,
    isActive: service.isActive,
  });
});

router.post(
  '/',
  requireAuth,
  requireRole(['STAFF']),
  validate(createServiceSchema),
  async (req, res) => {
    const data = req.body as z.infer<typeof createServiceSchema>;
    const created = await db.orm.public.Service.create(data);
    return sendSuccess(
      res,
      {
        id: created.id,
        name: created.name,
        description: created.description,
        durationMinutes: created.durationMinutes,
        price: created.price,
        isActive: created.isActive,
      },
      201
    );
  }
);

router.patch(
  '/:id',
  requireAuth,
  requireRole(['STAFF']),
  validate(updateServiceSchema),
  async (req, res) => {
    const id = String(req.params.id);
    const existing = await db.orm.public.Service.where({ id }).first();
    if (!existing) {
      throw new AppError(404, 'SERVICE_NOT_FOUND', 'Service not found');
    }

    const updates = req.body as z.infer<typeof updateServiceSchema>;
    await db.orm.public.Service.where({ id }).update(updates);
    const updated = await db.orm.public.Service.where({ id }).first();

    return sendSuccess(res, {
      id: updated!.id,
      name: updated!.name,
      description: updated!.description,
      durationMinutes: updated!.durationMinutes,
      price: updated!.price,
      isActive: updated!.isActive,
    });
  }
);

router.delete('/:id', requireAuth, requireRole(['STAFF']), async (req, res) => {
  const id = String(req.params.id);
  const existing = await db.orm.public.Service.where({ id }).first();
  if (!existing) {
    throw new AppError(404, 'SERVICE_NOT_FOUND', 'Service not found');
  }

  const linkedAppointments = await db.orm.public.Appointment.where({ serviceId: id }).all();
  if (linkedAppointments.length > 0) {
    // Soft-deactivate if referenced by historical appointments
    await db.orm.public.Service.where({ id }).update({ isActive: false });
    return sendSuccess(res, { id, deleted: false, deactivated: true });
  }

  await db.orm.public.Service.where({ id }).delete();
  return sendSuccess(res, { id, deleted: true });
});

export default router;
