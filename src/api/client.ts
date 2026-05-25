// ============================================================
// CycleFlow — 100% localStorage database + cycle engine
// ============================================================

// ─── Data Types ─────────────────────────────────────────────

export interface CycleLog {
  id: string;
  userId: string;
  date: string;       // YYYY-MM-DD (the day this was logged)
  startDate: string;  // period start date
  endDate?: string;
  flow: 'spotting' | 'light' | 'medium' | 'heavy' | 'super-heavy';
  bbt?: number;
  notes?: string;
  symptoms: string[];
  mood?: string;
  discharge?: string;
  createdAt: string;
  isPeriodDay?: boolean;
}

export interface JournalEntry {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  emoji: string;
  moodLabel: string;
  text: string;
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  cycleLength: number;
  periodLength: number;
  createdAt: string;
  supplements?: string[];
}

// ─── Local Storage Helpers ───────────────────────────────────

const KEYS = {
  users: '_cf_users',
  cycles: '_cf_cycles',
  journal: '_cf_journal',
  currentUser: 'user',
  token: 'token',
};

function getUsers(): User[] {
  try { return JSON.parse(localStorage.getItem(KEYS.users) || '[]'); } catch { return []; }
}
function setUsers(u: User[]) { localStorage.setItem(KEYS.users, JSON.stringify(u)); }

function getCyclesRaw(): CycleLog[] {
  try { return JSON.parse(localStorage.getItem(KEYS.cycles) || '[]'); } catch { return []; }
}
function setCyclesRaw(c: CycleLog[]) { localStorage.setItem(KEYS.cycles, JSON.stringify(c)); }

function getJournalRaw(): JournalEntry[] {
  try { return JSON.parse(localStorage.getItem(KEYS.journal) || '[]'); } catch { return []; }
}
function setJournalRaw(j: JournalEntry[]) { localStorage.setItem(KEYS.journal, JSON.stringify(j)); }

function getCurrentUserId(): string {
  try {
    const u = JSON.parse(localStorage.getItem(KEYS.currentUser) || 'null');
    return u?.id || '';
  } catch { return ''; }
}

function getCurrentUserFull(): User | null {
  const id = getCurrentUserId();
  if (!id) return null;
  return getUsers().find(u => u.id === id) || null;
}

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ─── Seed demo account ──────────────────────────────────────

function seedDemoIfNeeded() {
  const users = getUsers();
  if (users.find(u => u.email === 'demo@cycleflow.app')) return;

  const demoId = 'demo-user-001';
  const demoUser: User = {
    id: demoId,
    username: 'Demo User',
    email: 'demo@cycleflow.app',
    password: 'demo123',
    cycleLength: 28,
    periodLength: 5,
    createdAt: new Date(Date.now() - 180 * 86400000).toISOString(),
    supplements: ['vitamin-d', 'magnesium'],
  };
  users.push(demoUser);
  setUsers(users);

  // Seed 4 historical cycles for demo user
  const cycles = getCyclesRaw();
  const today = new Date();
  const mkDate = (daysAgo: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const seedCycles: CycleLog[] = [
    { id: uid(), userId: demoId, date: mkDate(5), startDate: mkDate(5), endDate: mkDate(1), flow: 'medium', symptoms: ['cramps', 'fatigue', 'bloating'], mood: '😔', isPeriodDay: true, createdAt: new Date(today.getTime() - 5 * 86400000).toISOString() },
    { id: uid(), userId: demoId, date: mkDate(33), startDate: mkDate(33), endDate: mkDate(29), flow: 'heavy', symptoms: ['cramps', 'headache', 'back-pain', 'fatigue'], mood: '😣', bbt: 36.4, isPeriodDay: true, notes: 'Heavy this time, felt tired all week', createdAt: new Date(today.getTime() - 33 * 86400000).toISOString() },
    { id: uid(), userId: demoId, date: mkDate(61), startDate: mkDate(61), endDate: mkDate(57), flow: 'medium', symptoms: ['cramps', 'bloating', 'mood-swings'], mood: '😐', isPeriodDay: true, createdAt: new Date(today.getTime() - 61 * 86400000).toISOString() },
    { id: uid(), userId: demoId, date: mkDate(89), startDate: mkDate(89), endDate: mkDate(85), flow: 'light', symptoms: ['spotting', 'fatigue'], mood: '🙂', bbt: 36.2, isPeriodDay: true, createdAt: new Date(today.getTime() - 89 * 86400000).toISOString() },
  ];
  seedCycles.forEach(c => cycles.push(c));
  setCyclesRaw(cycles);

  // Seed journal entries
  const journal = getJournalRaw();
  const seedJournal: JournalEntry[] = [
    { id: uid(), userId: demoId, date: mkDate(2), emoji: '✨', moodLabel: 'Grateful', text: 'Feeling so much better today! The cramps are mostly gone and I had enough energy for a long walk.', createdAt: new Date(today.getTime() - 2 * 86400000).toISOString() },
    { id: uid(), userId: demoId, date: mkDate(7), emoji: '🌸', moodLabel: 'Content', text: 'Cycle tracking has become such a helpful habit. Knowing what phase I am in helps me plan my week better.', createdAt: new Date(today.getTime() - 7 * 86400000).toISOString() },
  ];
  seedJournal.forEach(j => journal.push(j));
  setJournalRaw(journal);
}

seedDemoIfNeeded();

// ─── Cycle Engine ────────────────────────────────────────────

export interface PhaseInfo {
  phase: string;
  day: number;
  phaseColor: string;
  phaseEmoji: string;
  description: string;
}

export interface FertileWindow {
  start: Date;
  end: Date;
  ovulation: Date;
}

function parseLocalDate(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysBetween(a: Date, b: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((b.getTime() - a.getTime()) / msPerDay);
}

function getLastPeriodStart(cycles: CycleLog[]): Date | null {
  const periodCycles = cycles.filter(c => c.isPeriodDay !== false && c.startDate);
  if (!periodCycles.length) return null;
  const sorted = [...periodCycles].sort((a, b) =>
    parseLocalDate(b.startDate).getTime() - parseLocalDate(a.startDate).getTime()
  );
  return parseLocalDate(sorted[0].startDate);
}

export const cycleEngine = {
  getCurrentPhase(cycles: CycleLog[], cycleLength: number): PhaseInfo {
    const lastStart = getLastPeriodStart(cycles);
    if (!lastStart) {
      return { phase: 'Unknown', day: 0, phaseColor: '#a855f7', phaseEmoji: '🌙', description: 'Start logging to see your phase' };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayOfCycle = ((daysBetween(lastStart, today) % cycleLength) + cycleLength) % cycleLength + 1;

    const ovulationDay = Math.round(cycleLength - 14);
    const fertileStart = ovulationDay - 5;
    const lutealStart = ovulationDay + 2;

    if (dayOfCycle <= 5) {
      return { phase: 'Menstrual', day: dayOfCycle, phaseColor: '#e879a0', phaseEmoji: '🌹', description: 'Rest & replenish. Be gentle with yourself.' };
    } else if (dayOfCycle < fertileStart) {
      return { phase: 'Follicular', day: dayOfCycle, phaseColor: '#a855f7', phaseEmoji: '🌱', description: 'Energy rising. Great time to start new things!' };
    } else if (dayOfCycle <= ovulationDay) {
      return { phase: 'Ovulatory', day: dayOfCycle, phaseColor: '#fb923c', phaseEmoji: '☀️', description: 'Peak energy & confidence. Shine bright!' };
    } else if (dayOfCycle < lutealStart + 5) {
      return { phase: 'Luteal', day: dayOfCycle, phaseColor: '#38bdf8', phaseEmoji: '🍂', description: 'Wind down & reflect. Nourish your body.' };
    } else {
      return { phase: 'Late Luteal', day: dayOfCycle, phaseColor: '#f87171', phaseEmoji: '🌛', description: 'PMS zone. Be extra kind to yourself.' };
    }
  },

  getNextPeriodDate(cycles: CycleLog[], cycleLength: number): Date | null {
    const lastStart = getLastPeriodStart(cycles);
    if (!lastStart) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayOfCycle = daysBetween(lastStart, today) % cycleLength;
    const daysLeft = cycleLength - dayOfCycle;
    const next = new Date(today);
    next.setDate(today.getDate() + daysLeft);
    return next;
  },

  getFertileWindow(cycles: CycleLog[], cycleLength: number): FertileWindow | null {
    const lastStart = getLastPeriodStart(cycles);
    if (!lastStart) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Predict next cycle start
    const dayOfCycle = daysBetween(lastStart, today) % cycleLength;
    const nextStart = new Date(today);
    nextStart.setDate(today.getDate() + (cycleLength - dayOfCycle));

    // Ovulation ~14 days before next period
    const ovulation = new Date(nextStart);
    ovulation.setDate(nextStart.getDate() - 14);
    const fertileStart = new Date(ovulation);
    fertileStart.setDate(ovulation.getDate() - 5);
    const fertileEnd = new Date(ovulation);
    fertileEnd.setDate(ovulation.getDate() + 1);

    return { start: fertileStart, end: fertileEnd, ovulation };
  },

  getDayType(
    date: Date,
    cycles: CycleLog[],
    cycleLength: number,
    periodLength: number
  ): 'period' | 'fertile' | 'ovulation' | 'pms' | 'regular' | 'future' {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date = new Date(date);
    date.setHours(0, 0, 0, 0);

    const lastStart = getLastPeriodStart(cycles);
    if (!lastStart) return date > today ? 'future' : 'regular';

    // Check if actually logged as period
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const loggedPeriod = cycles.find(c => {
      if (!c.isPeriodDay) return false;
      const s = parseLocalDate(c.startDate);
      const e = c.endDate ? parseLocalDate(c.endDate) : new Date(s.getTime() + periodLength * 86400000);
      return date >= s && date <= e;
    });
    if (loggedPeriod) return 'period';

    if (date > today) {
      // Predict
      const dayOfCycle = ((daysBetween(lastStart, date) % cycleLength) + cycleLength) % cycleLength;
      const ovulationDay = cycleLength - 14;
      if (dayOfCycle < periodLength) return 'period';
      if (dayOfCycle >= ovulationDay - 5 && dayOfCycle < ovulationDay) return 'fertile';
      if (dayOfCycle === ovulationDay) return 'ovulation';
      if (dayOfCycle >= cycleLength - 5) return 'pms';
      return 'future';
    }

    const dayOfCycle = ((daysBetween(lastStart, date) % cycleLength) + cycleLength) % cycleLength;
    const ovulationDay = cycleLength - 14;
    if (dayOfCycle < periodLength) return 'period';
    if (dayOfCycle >= ovulationDay - 5 && dayOfCycle < ovulationDay) return 'fertile';
    if (dayOfCycle === ovulationDay) return 'ovulation';
    if (dayOfCycle >= cycleLength - 5) return 'pms';
    return 'regular';
  },

  getAverageCycleLength(cycles: CycleLog[]): number {
    const starts = [...new Set(cycles.filter(c => c.isPeriodDay).map(c => c.startDate))]
      .sort()
      .map(parseLocalDate);
    if (starts.length < 2) return 28;
    const diffs: number[] = [];
    for (let i = 1; i < starts.length; i++) {
      diffs.push(daysBetween(starts[i - 1], starts[i]));
    }
    return Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length);
  },

  getRegularityScore(cycles: CycleLog[]): { score: number; label: string } {
    const starts = [...new Set(cycles.filter(c => c.isPeriodDay).map(c => c.startDate))]
      .sort()
      .map(parseLocalDate);
    if (starts.length < 2) return { score: 0, label: 'Not enough data' };
    const diffs: number[] = [];
    for (let i = 1; i < starts.length; i++) {
      diffs.push(daysBetween(starts[i - 1], starts[i]));
    }
    const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    const variance = diffs.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / diffs.length;
    const stdDev = Math.sqrt(variance);
    const score = Math.max(0, Math.min(100, Math.round(100 - stdDev * 5)));
    let label = 'Very Regular';
    if (score < 40) label = 'Irregular';
    else if (score < 65) label = 'Somewhat Regular';
    else if (score < 85) label = 'Regular';
    return { score, label };
  },
};

// ─── API Object ──────────────────────────────────────────────

export const api = {
  register: async (data: { username: string; email: string; password: string }) => {
    const users = getUsers();
    if (users.find(u => u.email === data.email)) {
      throw { response: { data: { error: 'Email already registered' } } };
    }
    if (users.find(u => u.username.toLowerCase() === data.username.toLowerCase())) {
      throw { response: { data: { error: 'Username taken' } } };
    }
    const newUser: User = {
      id: uid(),
      username: data.username,
      email: data.email,
      password: data.password,
      cycleLength: 28,
      periodLength: 5,
      createdAt: new Date().toISOString(),
      supplements: [],
    };
    users.push(newUser);
    setUsers(users);
    const token = 'tok-' + uid();
    return { token, id: newUser.id, username: newUser.username, email: newUser.email };
  },

  login: async (data: { email: string; password: string }) => {
    const users = getUsers();
    const user = users.find(u => u.email === data.email);
    if (!user) {
      throw { response: { data: { error: 'No account found with that email.' } } };
    }
    if (user.password !== data.password) {
      throw { response: { data: { error: 'Incorrect password.' } } };
    }
    const token = 'tok-' + uid();
    return { token, id: user.id, username: user.username, email: user.email };
  },

  getCycles: async (): Promise<CycleLog[]> => {
    const userId = getCurrentUserId();
    return getCyclesRaw()
      .filter(c => c.userId === userId)
      .sort((a, b) => parseLocalDate(b.startDate).getTime() - parseLocalDate(a.startDate).getTime());
  },

  addCycle: async (data: Partial<CycleLog>): Promise<CycleLog> => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('Not logged in');
    const cycles = getCyclesRaw();
    const newCycle: CycleLog = {
      id: uid(),
      userId,
      date: data.date || todayStr(),
      startDate: data.startDate || todayStr(),
      endDate: data.endDate,
      flow: data.flow || 'medium',
      bbt: data.bbt,
      notes: data.notes,
      symptoms: data.symptoms || [],
      mood: data.mood,
      discharge: data.discharge,
      isPeriodDay: data.isPeriodDay !== undefined ? data.isPeriodDay : true,
      createdAt: new Date().toISOString(),
    };
    cycles.push(newCycle);
    setCyclesRaw(cycles);
    return newCycle;
  },

  updateCycle: async (id: string, data: Partial<CycleLog>): Promise<CycleLog> => {
    const cycles = getCyclesRaw();
    const idx = cycles.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Cycle not found');
    cycles[idx] = { ...cycles[idx], ...data };
    setCyclesRaw(cycles);
    return cycles[idx];
  },

  deleteCycle: async (id: string) => {
    setCyclesRaw(getCyclesRaw().filter(c => c.id !== id));
    return { success: true };
  },

  getJournalEntries: async (): Promise<JournalEntry[]> => {
    const userId = getCurrentUserId();
    return getJournalRaw()
      .filter(j => j.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  addJournalEntry: async (data: Partial<JournalEntry>): Promise<JournalEntry> => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('Not logged in');
    const entries = getJournalRaw();
    const newEntry: JournalEntry = {
      id: uid(),
      userId,
      date: data.date || todayStr(),
      emoji: data.emoji || '🌸',
      moodLabel: data.moodLabel || 'Neutral',
      text: data.text || '',
      createdAt: new Date().toISOString(),
    };
    entries.push(newEntry);
    setJournalRaw(entries);
    return newEntry;
  },

  updateJournalEntry: async (id: string, data: Partial<JournalEntry>): Promise<JournalEntry> => {
    const entries = getJournalRaw();
    const idx = entries.findIndex(j => j.id === id);
    if (idx === -1) throw new Error('Entry not found');
    entries[idx] = { ...entries[idx], ...data };
    setJournalRaw(entries);
    return entries[idx];
  },

  deleteJournalEntry: async (id: string) => {
    setJournalRaw(getJournalRaw().filter(j => j.id !== id));
    return { success: true };
  },

  getUserSettings: async (): Promise<User | null> => {
    return getCurrentUserFull();
  },

  updateUserSettings: async (data: Partial<User>): Promise<User> => {
    const userId = getCurrentUserId();
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    users[idx] = { ...users[idx], ...data };
    setUsers(users);
    // Also update cached user
    const cached = JSON.parse(localStorage.getItem(KEYS.currentUser) || 'null');
    if (cached) {
      localStorage.setItem(KEYS.currentUser, JSON.stringify({ ...cached, ...data }));
    }
    return users[idx];
  },

  chatWithDoctor: async (
    message: string,
    history: { role: 'user' | 'model'; parts: { text: string }[] }[],
    systemInstruction: string
  ): Promise<string> => {
    const apiKey = localStorage.getItem('gemini_api_key') || (typeof process !== 'undefined' ? (process.env?.GEMINI_API_KEY || '') : '');
    if (!apiKey) throw new Error('No API key configured.');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const formattedContents = [...history, { role: 'user', parts: [{ text: message }] }];
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: formattedContents,
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: { temperature: 0.7, maxOutputTokens: 1000 },
      }),
    });
    if (!response.ok) throw new Error(`API call failed: ${await response.text()}`);
    const resJson = await response.json();
    return resJson.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
  },
};
