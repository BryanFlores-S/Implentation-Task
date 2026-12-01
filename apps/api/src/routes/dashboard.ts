import { Router } from 'express';
import { db } from '../prisma/db';
import { requireAuth } from '../middleware/auth';
import { sendSuccess } from '../utils/apiResponse';

const router = Router();

router.get('/summary', requireAuth, async (req, res) => {
  const currentUser = req.user!;
  const isStaff = currentUser.role === 'STAFF';

  const appointments = isStaff
    ? await db.orm.public.Appointment.all()
    : await db.orm.public.Appointment.where({ clientId: currentUser.userId }).all();

  const services = await db.orm.public.Service.where({ isActive: true }).all();
  const notifications = await db.orm.public.Notification
    .where({ userId: currentUser.userId, isRead: false })
    .all();

  const summary: Record<string, number> = {
    totalAppointments: appointments.length,
    pendingAppointments: appointments.filter((a) => a.status === 'PENDING').length,
    confirmedAppointments: appointments.filter((a) => a.status === 'CONFIRMED').length,
    completedAppointments: appointments.filter((a) => a.status === 'COMPLETED').length,
    cancelledAppointments: appointments.filter((a) => a.status === 'CANCELLED').length,
    activeServices: services.length,
    unreadNotifications: notifications.length,
  };

  if (isStaff) {
    const users = await db.orm.public.User.all();
    summary.totalUsers = users.length;
  }

  return sendSuccess(res, summary);
});

export default router;
