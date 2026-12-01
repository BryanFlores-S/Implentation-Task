import { Router } from 'express';
import { z } from 'zod';
import { db } from '../prisma/db';
import { requireAuth, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AppError, sendSuccess } from '../utils/apiResponse';

const router = Router();

const listUsersQuerySchema = z.object({
  search: z.string().trim().optional(),
  role: z.enum(['CLIENT', 'STAFF']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const updateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  role: z.enum(['CLIENT', 'STAFF']).optional(),
});

router.get(
  '/',
  requireAuth,
  requireRole(['STAFF']),
  validate(listUsersQuerySchema, 'query'),
  async (req, res) => {
    const { search, role, page, limit } = listUsersQuerySchema.parse(req.query);

    let users = await db.orm.public.User.all();
    if (role) {
      users = users.filter((u) => u.role === role);
    }
    if (search) {
      const term = search.toLowerCase();
      users = users.filter(
        (u) =>
          u.fullName.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term)
      );
    }

    const total = users.length;
    const start = (page - 1) * limit;
    const paginated = users.slice(start, start + limit).map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
    }));

    return sendSuccess(res, paginated, 200, { page, limit, total });
  }
);

router.patch('/:id', requireAuth, validate(updateUserSchema), async (req, res) => {
  const id = String(req.params.id);
  const isStaff = req.user!.role === 'STAFF';
  const isSelf = req.user!.userId === id;

  if (!isStaff && !isSelf) {
    throw new AppError(403, 'FORBIDDEN', 'You can only update your own profile');
  }

  const updates = req.body as z.infer<typeof updateUserSchema>;
  if (!isStaff && updates.role !== undefined) {
    throw new AppError(403, 'FORBIDDEN', 'Only STAFF can change user roles');
  }

  const existing = await db.orm.public.User.where({ id }).first();
  if (!existing) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }

  await db.orm.public.User.where({ id }).update(updates);
  const updated = await db.orm.public.User.where({ id }).first();

  return sendSuccess(res, {
    id: updated!.id,
    fullName: updated!.fullName,
    email: updated!.email,
    role: updated!.role,
    createdAt: updated!.createdAt.toISOString(),
  });
});

export default router;
