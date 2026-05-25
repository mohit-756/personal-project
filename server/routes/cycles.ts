import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { getDb, writeDb } from '../db.js';
import { authMiddleware, AuthRequest } from '../middleware.js';

const router = Router();
router.use(authMiddleware);

router.get('/', (req: AuthRequest, res: Response) => {
  const db = getDb();
  const cycles = db.cycles
    .filter(c => c.userId === req.userId)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  res.json(cycles);
});

router.post('/', async (req: AuthRequest, res: Response) => {
  const { startDate, endDate, flow, notes, symptoms } = req.body;
  if (!startDate || !flow) {
    return res.status(400).json({ error: 'startDate and flow required' });
  }
  if (!['light', 'medium', 'heavy'].includes(flow)) {
    return res.status(400).json({ error: 'flow must be light, medium, or heavy' });
  }

  const db = getDb();
  const cycle = {
    id: uuid(),
    userId: req.userId!,
    startDate,
    endDate: endDate || undefined,
    flow,
    notes: notes || undefined,
    symptoms: symptoms || undefined,
    createdAt: new Date().toISOString(),
  };
  db.cycles.push(cycle);
  await writeDb();
  res.status(201).json(cycle);
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  const db = getDb();
  const idx = db.cycles.findIndex(c => c.id === req.params.id && c.userId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'Cycle not found' });

  const { startDate, endDate, flow, notes, symptoms } = req.body;
  if (startDate) db.cycles[idx].startDate = startDate;
  if (endDate !== undefined) db.cycles[idx].endDate = endDate || undefined;
  if (flow) db.cycles[idx].flow = flow;
  if (notes !== undefined) db.cycles[idx].notes = notes || undefined;
  if (symptoms !== undefined) db.cycles[idx].symptoms = symptoms || undefined;
  await writeDb();
  res.json(db.cycles[idx]);
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const db = getDb();
  const idx = db.cycles.findIndex(c => c.id === req.params.id && c.userId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'Cycle not found' });

  db.cycles.splice(idx, 1);
  await writeDb();
  res.json({ success: true });
});

export default router;
