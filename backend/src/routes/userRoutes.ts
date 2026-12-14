import { Router } from 'express';
import prisma from '../config/prisma';

const router = Router();
const WCC_EMAIL_DOMAIN = '@wcc.edu.in';

// Create a demo user. Domain filtering is not proof of email ownership.
router.post('/', async (req, res) => {
  try {
    const { email, displayName, role } = req.body;
    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (
      !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalizedEmail) ||
      !normalizedEmail.endsWith(WCC_EMAIL_DOMAIN) ||
      typeof displayName !== 'string' ||
      !displayName.trim() ||
      !['PASSENGER', 'DRIVER'].includes(role)
    ) {
      res.status(400).json({
        success: false,
        message:
          'A valid @wcc.edu.in email, display name, and role are required for this demo.',
      });
      return;
    }

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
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
