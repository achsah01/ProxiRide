import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import prisma from './config/prisma';
import userRoutes from './routes/userRoutes';
import rideRoutes from './routes/rideRoutes';
import bookingRoutes from './routes/bookingRoutes';
import demoRoutingRoutes from './routes/demoRoutingRoutes';
import demoRoadMatchRoutes from './routes/demoRoadMatchRoutes';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/demo-routing', demoRoutingRoutes);
app.use('/api/demo-routing', demoRoadMatchRoutes);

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

export default app;