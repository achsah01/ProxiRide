import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import prisma from './config/prisma';
import userRoutes from './routes/userRoutes';
import demoRoutingRoutes from './routes/demoRoutingRoutes';
import rideRoutes from './routes/rideRoutes';
import bookingRoutes from './routes/bookingRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

const app = express();

app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean);
app.set('trust proxy', process.env.TRUST_PROXY_HOPS ? Number(process.env.TRUST_PROXY_HOPS) : 0);
app.use(cors({ origin: (origin, callback) => {
  if (!origin) return callback(null, true);
  if (process.env.NODE_ENV !== 'production' && allowedOrigins.length === 0) return callback(null, true);
  return callback(null, allowedOrigins.includes(origin));
}, credentials: false }));
app.use(express.json({ limit: '32kb' }));
app.use('/api/users', userRoutes);
app.use('/api/demo-routing', demoRoutingRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/bookings', bookingRoutes);

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'PROXI-RIDE backend is running',
    environment: process.env.NODE_ENV || 'development',
  });
});

app.get('/health/database', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: 'Database connected successfully',
    });
  } catch (error) {
    console.error('Database connection failed:', error);

    res.status(500).json({
      success: false,
      message: 'Database connection failed',
    });
  }
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
