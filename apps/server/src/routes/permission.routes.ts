import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const permissions = await prisma.permission.findMany({
      orderBy: [{ type: 'asc' }, { id: 'asc' }],
    });

    res.json({
      code: 0,
      message: 'success',
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
});

export default router;