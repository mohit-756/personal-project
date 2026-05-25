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
  // Symptom tracking fields (scale 1-5 unless otherwise noted)
  cramps?: number; // 1-5
  bloating?: number; // 1-5
  headache?: number; // 1-5
  mood?: string; // e.g., happy, sad, irritable, anxious
  energy?: number; // 1-5
  breastTenderness?: number; // 1-5
  acne?: number; // 1-5
  cravings?: string;
  sleepQuality?: number; // 1-5
  basalBodyTemp?: number; // e.g., 98.6
  intercourse?: boolean; // true if had intercourse (unprotected? we can just flag)
  medications?: string; // e.g., birth control, supplements
  weight?: number; // in kg or lbs? we'll leave unit up to user
  waterIntake?: number; // in glasses or liters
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
