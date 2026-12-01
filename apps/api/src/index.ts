import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

import authRoutes from './routes/auth';
import serviceRoutes from './routes/services';
import appointmentRoutes from './routes/appointments';
import dashboardRoutes from './routes/dashboard';
import userRoutes from './routes/users';
import webhookRoutes from './routes/webhooks';
import aiRoutes from './routes/ai';
import { errorHandler } from './middleware/errorHandler';
import { sendError, sendSuccess } from './utils/apiResponse';
import { initWebSocketServer } from './ws/socketServer';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:3000';

// SEG-07: Security headers and strict CORS with credentials
app.use(helmet());
app.use(
  cors({
    origin: ALLOWED_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Webhook-Signature'],
  })
);
app.use(cookieParser());

// Capture rawBody for HMAC-SHA256 webhook signature verification
app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      (req as { rawBody?: Buffer }).rawBody = buf;
    },
  })
);

// Healthcheck endpoint
app.get('/api/v1/health', (_req, res) => {
  return sendSuccess(res, {
    status: 'ok',
    service: 'centralis-api',
    timestamp: new Date().toISOString(),
  });
});

// Core Phase 1 & Phase 2 REST Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/services', serviceRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/webhooks', webhookRoutes);
app.use('/api/v1/ai', aiRoutes);
// Note: Mount Mateo's isolated GraphQL router here once merged from his branch:
// import graphqlRouter from './graphql';
// app.use('/api/v1/graphql', graphqlRouter);

// 404 fallback for unmatched API routes
app.use((_req, res) => {
  return sendError(res, 404, 'NOT_FOUND', 'The requested API endpoint does not exist');
});

// Global Error Handler (SEG-06: standardized JSON envelope, no stack trace leakage)
app.use(errorHandler);

const server = http.createServer(app);
initWebSocketServer(server);

server.listen(PORT, () => {
  console.log(`Centralis API running at http://localhost:${PORT}/api/v1`);
});

export default app;
