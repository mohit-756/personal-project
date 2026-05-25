import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'db.json');

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface Cycle {
  id: string;
  userId: string;
  startDate: string;
  endDate?: string;
  flow: 'light' | 'medium' | 'heavy';
  notes?: string;
  symptoms?: {
    cramps?: number;
    mood?: string;
    energy?: number;
    headache?: number;
    bloating?: boolean;
    breastTenderness?: boolean;
    acne?: boolean;
    cravings?: boolean;
    sleepQuality?: number;
  };
  createdAt: string;
}

export interface Friendship {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: 'pending' | 'accepted';
  createdAt: string;
}

export interface DbSchema {
  users: User[];
  cycles: Cycle[];
  friendships: Friendship[];
}

const defaultData: DbSchema = {
  users: [],
  cycles: [],
  friendships: [],
};

let data: DbSchema = { ...defaultData };

export function getDb(): DbSchema {
  return data;
}

export async function initDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      data = JSON.parse(raw);
    } else {
      data = { ...defaultData };
      await writeDb();
    }
  } catch {
    data = { ...defaultData };
    await writeDb();
  }
}

export async function writeDb() {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
