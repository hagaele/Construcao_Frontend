import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';

export const settingsRouter = Router();

settingsRouter.use(requireAuth);

// GET /settings
settingsRouter.get('/', async (req: AuthRequest, res: Response) => {
  try {
    let settings = await prisma.settings.findUnique({ where: { userId: req.userId! } });

    if (!settings) {
      settings = await prisma.settings.create({
        data: { userId: req.userId!, workTime: 25, shortBreakTime: 5, longBreakTime: 15 },
      });
    }

    return res.json(settings);
  } catch (error) {
    console.error('[GET /settings]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// PUT /settings
settingsRouter.put('/', async (req: AuthRequest, res: Response) => {
  try {
    const { workTime, shortBreakTime, longBreakTime } = req.body as {
      workTime: number;
      shortBreakTime: number;
      longBreakTime: number;
    };

    if (!Number.isInteger(workTime) || !Number.isInteger(shortBreakTime) || !Number.isInteger(longBreakTime)) {
      return res.status(400).json({ message: 'Valores inválidos: todos os tempos devem ser inteiros' });
    }

    if (workTime <= 0 || shortBreakTime <= 0 || longBreakTime <= 0) {
      return res.status(400).json({ message: 'Valores inválidos: todos os tempos devem ser maiores que zero' });
    }

    const settings = await prisma.settings.upsert({
      where: { userId: req.userId! },
      update: { workTime, shortBreakTime, longBreakTime },
      create: { userId: req.userId!, workTime, shortBreakTime, longBreakTime },
    });

    return res.json(settings);
  } catch (error) {
    console.error('[PUT /settings]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});
