import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from './db';

async function main() {
  console.log('Starting Centralis / Reservation database seed...');

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // Clean existing seed records in dependency order to keep seed idempotent
  await db.orm.public.Notification.where((n) => n.id.neq('')).deleteAll();
  await db.orm.public.Appointment.where((a) => a.id.neq('')).deleteAll();
  await db.orm.public.Service.where((s) => s.id.neq('')).deleteAll();
  await db.orm.public.User.where((u) => u.id.neq('')).deleteAll();

  // 1. Seed Users (CLIENT & STAFF)
  const users = [
    {
      id: 'usr_01',
      fullName: 'Bryan Flores',
      email: 'bryan@uce.edu.ec',
      passwordHash,
      role: 'CLIENT',
    },
    {
      id: 'usr_02',
      fullName: 'Dr. Mateo Males',
      email: 'staff@uce.edu.ec',
      passwordHash,
      role: 'STAFF',
    },
    {
      id: 'usr_03',
      fullName: 'Ana Lucía Torres',
      email: 'ana.torres@uce.edu.ec',
      passwordHash,
      role: 'CLIENT',
    },
    {
      id: 'usr_04',
      fullName: 'Mateo Males',
      email: 'mateo@uce.edu.ec',
      passwordHash,
      role: 'STAFF',
    },
  ];
  for (const user of users) {
    await db.orm.public.User.create(user);
  }

  // 2. Seed Services (at least 5 active services)
  const services = [
    {
      id: 'srv_01',
      name: 'Academic Advising Session',
      description: '30-minute one-on-one mentoring on curriculum, credits, and semester planning.',
      durationMinutes: 30,
      price: 0.0,
      isActive: true,
    },
    {
      id: 'srv_02',
      name: 'Thesis & Capstone Review',
      description: '45-minute technical review of research methodology and software architecture.',
      durationMinutes: 45,
      price: 15.0,
      isActive: true,
    },
    {
      id: 'srv_03',
      name: 'Laboratory Equipment Reservation',
      description: '60-minute access to the Systems Engineering networking and cloud lab.',
      durationMinutes: 60,
      price: 10.0,
      isActive: true,
    },
    {
      id: 'srv_04',
      name: 'Enrollment & Transcript Verification',
      description: '20-minute administrative appointment for official academic records.',
      durationMinutes: 20,
      price: 5.0,
      isActive: true,
    },
    {
      id: 'srv_05',
      name: 'Career & Internship Counseling',
      description: '40-minute portfolio review and pre-professional internship placement guidance.',
      durationMinutes: 40,
      price: 0.0,
      isActive: true,
    },
  ];
  for (const service of services) {
    await db.orm.public.Service.create(service);
  }

  // 3. Seed Sample Appointments
  const appointments = [
    {
      id: 'apt_01',
      clientId: 'usr_01',
      serviceId: 'srv_01',
      staffId: 'usr_02',
      scheduledAt: new Date('2026-12-05T15:00:00.000Z'),
      status: 'CONFIRMED',
      notes: 'Review 7th semester syllabus.',
    },
    {
      id: 'apt_02',
      clientId: 'usr_01',
      serviceId: 'srv_02',
      staffId: 'usr_02',
      scheduledAt: new Date('2026-12-08T14:00:00.000Z'),
      status: 'PENDING',
      notes: 'Present microservices architecture draft.',
    },
    {
      id: 'apt_03',
      clientId: 'usr_03',
      serviceId: 'srv_03',
      staffId: 'usr_02',
      scheduledAt: new Date('2026-12-09T16:30:00.000Z'),
      status: 'COMPLETED',
      notes: 'Completed Docker & Kubernetes lab session.',
    },
    {
      id: 'apt_04',
      clientId: 'usr_03',
      serviceId: 'srv_04',
      staffId: 'usr_02',
      scheduledAt: new Date('2026-12-10T10:00:00.000Z'),
      status: 'CANCELLED',
      notes: 'Rescheduled due to exam conflict.',
    },
  ];
  for (const appointment of appointments) {
    await db.orm.public.Appointment.create(appointment);
  }

  // 4. Seed Sample Notifications
  const notifications = [
    {
      id: 'ntf_01',
      userId: 'usr_01',
      appointmentId: 'apt_01',
      event: 'APPOINTMENT_STATUS_UPDATED',
      message: 'Your Academic Advising Session has been confirmed.',
      isRead: false,
    },
    {
      id: 'ntf_02',
      userId: 'usr_01',
      appointmentId: 'apt_02',
      event: 'APPOINTMENT_STATUS_UPDATED',
      message: 'Your Thesis & Capstone Review request is pending confirmation.',
      isRead: false,
    },
  ];
  for (const notification of notifications) {
    await db.orm.public.Notification.create(notification);
  }

  console.log('Seed completed: 4 users, 5 services, 4 appointments, 2 notifications.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
