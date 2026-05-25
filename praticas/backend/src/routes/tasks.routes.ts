import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const tasksRouter = Router();

// GET /tasks — lista todas as tasks ordenadas por data
tasksRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { startDate: 'desc' },
    });

    // BigInt não é serializável por padrão — converte para string
    const serialized = tasks.map((t) => ({
      ...t,
      startDate: t.startDate.toString(),
      completeDate: t.completeDate?.toString() ?? null,
      interruptDate: t.interruptDate?.toString() ?? null,
    }));

    return res.json(serialized);
  } catch (error) {
    console.error('[GET /tasks]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// POST /tasks — cria nova task
tasksRouter.post('/', async (req: Request, res: Response) => {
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
      data: { id, name, duration, type, startDate: BigInt(startDate) },
    });

    return res.status(201).json({
      ...task,
      startDate: task.startDate.toString(),
      completeDate: task.completeDate?.toString() ?? null,
      interruptDate: task.interruptDate?.toString() ?? null,
    });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return res.status(409).json({ message: 'Task com este id já existe' });
    }
    console.error('[POST /tasks]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// PATCH /tasks/:id/complete — marca task como concluída
tasksRouter.patch('/:id/complete', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { completeDate } = req.body as { completeDate: number };

    if (!completeDate) {
      return res.status(400).json({ message: 'Campo obrigatório: completeDate' });
    }

    const task = await prisma.task.update({
      where: { id },
      data: { completeDate: BigInt(completeDate) },
    });

    return res.json({
      ...task,
      startDate: task.startDate.toString(),
      completeDate: task.completeDate?.toString() ?? null,
      interruptDate: task.interruptDate?.toString() ?? null,
    });
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ message: 'Task não encontrada' });
    }
    console.error('[PATCH /tasks/:id/complete]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// PATCH /tasks/:id/interrupt — marca task como interrompida
tasksRouter.patch('/:id/interrupt', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { interruptDate } = req.body as { interruptDate: number };

    if (!interruptDate) {
      return res.status(400).json({ message: 'Campo obrigatório: interruptDate' });
    }

    const task = await prisma.task.update({
      where: { id },
      data: { interruptDate: BigInt(interruptDate) },
    });

    return res.json({
      ...task,
      startDate: task.startDate.toString(),
      completeDate: task.completeDate?.toString() ?? null,
      interruptDate: task.interruptDate?.toString() ?? null,
    });
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ message: 'Task não encontrada' });
    }
    console.error('[PATCH /tasks/:id/interrupt]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// DELETE /tasks — apaga todo o histórico
tasksRouter.delete('/', async (_req: Request, res: Response) => {
  try {
    await prisma.task.deleteMany();
    return res.status(204).send();
  } catch (error) {
    console.error('[DELETE /tasks]', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
});
