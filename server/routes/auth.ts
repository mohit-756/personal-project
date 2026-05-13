import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { getDb, writeDb } from '../db.js';
import { generateToken } from '../middleware.js';

const router = Router();

router.post('/register', async (req: Request, res: Response) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password required' });
  }

  const db = getDb();
  if (db.users.find(u => u.email === email)) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  if (db.users.find(u => u.username === username)) {
    return res.status(409).json({ error: 'Username taken' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = {
    id: uuid(),
    username,
    email,
    password: hashed,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  await writeDb();

  const token = generateToken(user.id);
  res.status(201).json({ token, user: { id: user.id, username, email } });
});

router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const db = getDb();
  const user = db.users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = generateToken(user.id);
  res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
});

export default router;
