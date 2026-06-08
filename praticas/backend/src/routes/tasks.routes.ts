import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';

export const tasksRouter = Router();

tasksRouter.use(requireAuth);

function serializeTask(t: any) {
  return {
    ...t,
    startDate: t.startDate.toString(),
    completeDate: t.completeDate?.toString() ?? null,
    interruptDate: t.interruptDate?.toString() ?? null,
  };
}

// GET /tasks
tasksRouter.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.userId! },
      orderBy: { startDate: 'desc' },
    });
    return res.json(tasks.map(serializeTask));
  } catch (error) {
    console.error('[GET /tasks]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// POST /tasks
tasksRouter.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { id, name, duration, type, startDate } = req.body as {
      id: string;
      name: string;
      duration: number;
      type: string;
      startDate: number;
    };

    if (!id || !name || !type || !Number.isInteger(duration) || !startDate) {
      return res.status(400).json({ message: 'Campos obrigatórios: id, name, duration (int), type, startDate' });
    }

    const task = await prisma.task.create({
      data: { id, name, duration, type, startDate: BigInt(startDate), userId: req.userId! },
    });

    return res.status(201).json(serializeTask(task));
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return res.status(409).json({ message: 'Task com este id já existe' });
    }
    console.error('[POST /tasks]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// PATCH /tasks/:id/complete
tasksRouter.patch('/:id/complete', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { completeDate } = req.body as { completeDate: number };

    if (!completeDate) {
      return res.status(400).json({ message: 'Campo obrigatório: completeDate' });
    }

    const existing = await prisma.task.findFirst({ where: { id, userId: req.userId! } });
    if (!existing) return res.status(404).json({ message: 'Task não encontrada' });

    const task = await prisma.task.update({
      where: { id },
      data: { completeDate: BigInt(completeDate) },
    });

    return res.json(serializeTask(task));
  } catch (error) {
    console.error('[PATCH /tasks/:id/complete]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// PATCH /tasks/:id/interrupt
tasksRouter.patch('/:id/interrupt', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { interruptDate } = req.body as { interruptDate: number };

    if (!interruptDate) {
      return res.status(400).json({ message: 'Campo obrigatório: interruptDate' });
    }

    const existing = await prisma.task.findFirst({ where: { id, userId: req.userId! } });
    if (!existing) return res.status(404).json({ message: 'Task não encontrada' });

    const task = await prisma.task.update({
      where: { id },
      data: { interruptDate: BigInt(interruptDate) },
    });

    return res.json(serializeTask(task));
  } catch (error) {
    console.error('[PATCH /tasks/:id/interrupt]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// DELETE /tasks
tasksRouter.delete('/', async (req: AuthRequest, res: Response) => {
  try {
    await prisma.task.deleteMany({ where: { userId: req.userId! } });
    return res.status(204).send();
  } catch (error) {
    console.error('[DELETE /tasks]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});
