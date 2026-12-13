import { Router } from 'express';
import prisma from '../config/prisma';

const router = Router();

// Create a demo user
router.post('/', async (req, res) => {
  try {
    const { email, displayName, role } = req.body;

    if (
      typeof email !== 'string' ||
      typeof displayName !== 'string' ||
      !['PASSENGER', 'DRIVER'].includes(role)
    ) {
      res.status(400).json({
        success: false,
        message: 'Valid email, display name, and role are required.',
      });
      return;
    }

    const user = await prisma.user.create({
      data: {
        email: email.trim().toLowerCase(),
        displayName: displayName.trim(),
        role,
      },
    });

    res.status(201).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('User creation failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not create user. The email may already be registered.',
    });
  }
});

// Get users (development only)
router.get('/', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('Fetching users failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not fetch users.',
    });
  }
});

export default router;