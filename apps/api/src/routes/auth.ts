import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../prisma/db';
import { validate } from '../middleware/validate';
import { AUTH_COOKIE_NAME, requireAuth, signAuthToken } from '../middleware/auth';
import { AppError, sendSuccess } from '../utils/apiResponse';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Must be a valid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email('Must be a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  maxAge: 2 * 60 * 60 * 1000, // 2 hours
  path: '/',
};

function toPublicUser(user: {
  id: string;
  fullName: string;
  email: string;
  role: string;
  createdAt: Date;
}) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post('/register', validate(registerSchema), async (req, res) => {
  const { fullName, email, password } = req.body as z.infer<typeof registerSchema>;

  const existing = await db.orm.public.User.where({ email }).first();
  if (existing) {
    throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await db.orm.public.User.create({
    fullName,
    email,
    passwordHash,
    role: 'CLIENT',
  });

  const token = signAuthToken({
    userId: created.id,
    email: created.email,
    role: created.role as 'CLIENT' | 'STAFF',
  });

  res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
  return sendSuccess(res, toPublicUser(created), 201);
});

router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;

  const user = await db.orm.public.User.where({ email }).first();
  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash);
  if (!isValidPassword) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const token = signAuthToken({
    userId: user.id,
    email: user.email,
    role: user.role as 'CLIENT' | 'STAFF',
  });

  res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
  return sendSuccess(res, toPublicUser(user), 200);
});

router.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  return sendSuccess(res, { loggedOut: true }, 200);
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await db.orm.public.User.where({ id: req.user!.userId }).first();
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Authenticated user record not found');
  }

  return sendSuccess(res, toPublicUser(user), 200);
});

export default router;
