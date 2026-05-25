import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { getDb, writeDb } from '../db.js';
import { authMiddleware, AuthRequest } from '../middleware.js';

const router = Router();
router.use(authMiddleware);

router.get('/', (req: AuthRequest, res: Response) => {
  const db = getDb();
  const friendIds = db.friendships
    .filter(f => (f.requesterId === req.userId || f.addresseeId === req.userId) && f.status === 'accepted')
    .map(f => f.requesterId === req.userId ? f.addresseeId : f.requesterId);

  const friends = db.users
    .filter(u => friendIds.includes(u.id))
    .map(u => ({ id: u.id, username: u.username, email: u.email }));

  res.json(friends);
});

router.get('/feed', (req: AuthRequest, res: Response) => {
  const db = getDb();
  const friendIds = db.friendships
    .filter(f => (f.requesterId === req.userId || f.addresseeId === req.userId) && f.status === 'accepted')
    .map(f => f.requesterId === req.userId ? f.addresseeId : f.requesterId);

  const feed = db.cycles
    .filter(c => friendIds.includes(c.userId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 50)
    .map(c => {
      const user = db.users.find(u => u.id === c.userId);
      return { ...c, user: user ? { id: user.id, username: user.username } : null };
    });

  res.json(feed);
});

router.post('/request', async (req: AuthRequest, res: Response) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: 'Username required' });

  const db = getDb();
  const target = db.users.find(u => u.username === username);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.id === req.userId) return res.status(400).json({ error: 'Cannot add yourself' });

  const existing = db.friendships.find(
    f => (f.requesterId === req.userId && f.addresseeId === target.id) ||
         (f.requesterId === target.id && f.addresseeId === req.userId)
  );
  if (existing) return res.status(409).json({ error: 'Friend request already exists' });

  const friendship = {
    id: uuid(),
    requesterId: req.userId!,
    addresseeId: target.id,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };
  db.friendships.push(friendship);
  await writeDb();
  res.status(201).json(friendship);
});

router.get('/requests', (req: AuthRequest, res: Response) => {
  const db = getDb();
  const requests = db.friendships
    .filter(f => f.addresseeId === req.userId && f.status === 'pending')
    .map(f => {
      const user = db.users.find(u => u.id === f.requesterId);
      return { ...f, requester: user ? { id: user.id, username: user.username } : null };
    });
  res.json(requests);
});

router.post('/accept/:id', async (req: AuthRequest, res: Response) => {
  const db = getDb();
  const f = db.friendships.find(fr => fr.id === req.params.id && fr.addresseeId === req.userId);
  if (!f) return res.status(404).json({ error: 'Request not found' });
  f.status = 'accepted';
  await writeDb();
  res.json(f);
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const db = getDb();
  const idx = db.friendships.findIndex(
    f => f.id === req.params.id && (f.requesterId === req.userId || f.addresseeId === req.userId) && f.status === 'accepted'
  );
  if (idx === -1) return res.status(404).json({ error: 'Friendship not found' });
  db.friendships.splice(idx, 1);
  await writeDb();
  res.json({ success: true });
});

export default router;
