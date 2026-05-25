import { format, subDays } from 'date-fns';

export interface CycleSymptoms {
  cramps?: number;
  mood?: string;
  energy?: number;
  headache?: number;
  bloating?: boolean;
  breastTenderness?: boolean;
  acne?: boolean;
  cravings?: boolean;
  sleepQuality?: number;
}

export interface CycleData {
  id: string;
  userId: string;
  startDate: string;
  endDate?: string;
  flow: 'light' | 'medium' | 'heavy';
  notes?: string;
  symptoms?: CycleSymptoms;
  createdAt: string;
}

export interface FriendData {
  id: string;
  username: string;
  email: string;
}

export interface FriendFeedEntry extends CycleData {
  user: { id: string; username: string } | null;
}

export interface FriendRequest {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: 'pending' | 'accepted';
  requester?: { id: string; username: string };
}

interface LocalUser {
  id: string;
  username: string;
  email: string;
  password?: string;
  createdAt: string;
}

// Simulated local database in localStorage
function getLocalUsers(): LocalUser[] {
  const data = localStorage.getItem('_cycleflow_users');
  return data ? JSON.parse(data) : [];
}

function setLocalUsers(users: LocalUser[]) {
  localStorage.setItem('_cycleflow_users', JSON.stringify(users));
}

function getLocalCycles(): CycleData[] {
  const data = localStorage.getItem('_cycleflow_cycles');
  return data ? JSON.parse(data) : [];
}

function setLocalCycles(cycles: CycleData[]) {
  localStorage.setItem('_cycleflow_cycles', JSON.stringify(cycles));
}

function getLocalFriendships(): FriendRequest[] {
  const data = localStorage.getItem('_cycleflow_friendships');
  return data ? JSON.parse(data) : [];
}

function setLocalFriendships(friendships: FriendRequest[]) {
  localStorage.setItem('_cycleflow_friendships', JSON.stringify(friendships));
}

// Seeding standard mock data if empty
export function seedMockDatabase() {
  const users = getLocalUsers();
  const cycles = getLocalCycles();
  const friendships = getLocalFriendships();

  // Create standard mock users if they don't exist
  let hasSarah = users.some(u => u.username === 'sarah');
  let hasChloe = users.some(u => u.username === 'chloe');

  if (!hasSarah) {
    users.push({
      id: 'mock-user-sarah',
      username: 'Sarah (Sister)',
      email: 'sarah@family.com',
      createdAt: new Date().toISOString()
    });
  }
  if (!hasChloe) {
    users.push({
      id: 'mock-user-chloe',
      username: 'Chloe (Bestie)',
      email: 'chloe@bestie.com',
      createdAt: new Date().toISOString()
    });
  }
  setLocalUsers(users);

  // Seed cycles for mock users if none exist for them
  const sarahCycles = cycles.filter(c => c.userId === 'mock-user-sarah');
  if (sarahCycles.length === 0) {
    const today = new Date();
    // Cycle 1: Started 24 days ago
    cycles.push({
      id: 'sarah-cycle-1',
      userId: 'mock-user-sarah',
      startDate: subDays(today, 24).toISOString().slice(0, 10),
      endDate: subDays(today, 19).toISOString().slice(0, 10),
      flow: 'medium',
      notes: 'Feeling a bit low energy, but doing fine!',
      createdAt: subDays(today, 24).toISOString(),
      symptoms: { cramps: 3, mood: 'Tired', energy: 2, bloating: true }
    });
    // Cycle 2: Started 52 days ago
    cycles.push({
      id: 'sarah-cycle-2',
      userId: 'mock-user-sarah',
      startDate: subDays(today, 52).toISOString().slice(0, 10),
      endDate: subDays(today, 47).toISOString().slice(0, 10),
      flow: 'heavy',
      notes: 'Cramps were pretty bad this time.',
      createdAt: subDays(today, 52).toISOString(),
      symptoms: { cramps: 4, mood: 'Sensitive', energy: 1, headache: 3, cravings: true }
    });
  }

  const chloeCycles = cycles.filter(c => c.userId === 'mock-user-chloe');
  if (chloeCycles.length === 0) {
    const today = new Date();
    // Cycle 1: Started 5 days ago (ongoing or light)
    cycles.push({
      id: 'chloe-cycle-1',
      userId: 'mock-user-chloe',
      startDate: subDays(today, 5).toISOString().slice(0, 10),
      flow: 'light',
      notes: 'Starting light. Yoga helps!',
      createdAt: subDays(today, 5).toISOString(),
      symptoms: { cramps: 1, mood: 'Calm', energy: 4, bloating: false }
    });
    // Cycle 2: Started 33 days ago
    cycles.push({
      id: 'chloe-cycle-2',
      userId: 'mock-user-chloe',
      startDate: subDays(today, 33).toISOString().slice(0, 10),
      endDate: subDays(today, 28).toISOString().slice(0, 10),
      flow: 'medium',
      createdAt: subDays(today, 33).toISOString(),
      symptoms: { cramps: 2, mood: 'Happy', energy: 3, sleepQuality: 4 }
    });
  }
  setLocalCycles(cycles);
}

// Seed the database right away
seedMockDatabase();

// Get currently logged in user id
function getCurrentUserId(): string {
  const saved = localStorage.getItem('user');
  if (saved) {
    try {
      const u = JSON.parse(saved);
      return u.id || '';
    } catch {
      return '';
    }
  }
  return '';
}

export const api = {
  register: async (data: { username: string; email: string; password?: string }) => {
    const users = getLocalUsers();
    if (users.find(u => u.email === data.email)) {
      throw { response: { data: { error: 'Email already registered' } } };
    }
    if (users.find(u => u.username === data.username)) {
      throw { response: { data: { error: 'Username taken' } } };
    }

    const newUser: LocalUser = {
      id: 'user-' + Math.random().toString(36).substring(2, 11),
      username: data.username,
      email: data.email,
      password: data.password || 'password123',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    setLocalUsers(users);

    const token = 'mock-jwt-token-' + Math.random().toString(36).substring(2, 11);

    // Auto-create friendships with mock friends for a fun demonstration
    const friendships = getLocalFriendships();
    friendships.push({
      id: 'friendship-sarah-' + newUser.id,
      requesterId: 'mock-user-sarah',
      addresseeId: newUser.id,
      status: 'accepted'
    });
    friendships.push({
      id: 'friendship-chloe-' + newUser.id,
      requesterId: 'mock-user-chloe',
      addresseeId: newUser.id,
      status: 'accepted'
    });
    setLocalFriendships(friendships);

    return { token, id: newUser.id, username: newUser.username, email: newUser.email };
  },

  login: async (data: { email: string; password?: string }) => {
    const users = getLocalUsers();
    const user = users.find(u => u.email === data.email);
    if (!user) {
      throw { response: { data: { error: 'Invalid credentials. Hint: click Create Account if you do not have one!' } } };
    }
    // Simple mock comparison
    const token = 'mock-jwt-token-' + Math.random().toString(36).substring(2, 11);

    // Ensure friendships with mock friends exist
    const friendships = getLocalFriendships();
    if (!friendships.some(f => f.addresseeId === user.id || f.requesterId === user.id)) {
      friendships.push({
        id: 'friendship-sarah-' + user.id,
        requesterId: 'mock-user-sarah',
        addresseeId: user.id,
        status: 'accepted'
      });
      friendships.push({
        id: 'friendship-chloe-' + user.id,
        requesterId: 'mock-user-chloe',
        addresseeId: user.id,
        status: 'accepted'
      });
      setLocalFriendships(friendships);
    }

    return { token, id: user.id, username: user.username, email: user.email };
  },

  getCycles: async () => {
    const userId = getCurrentUserId();
    const cycles = getLocalCycles();
    return cycles
      .filter(c => c.userId === userId)
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  },

  addCycle: async (data: { startDate: string; flow: string; endDate?: string; notes?: string; symptoms?: CycleSymptoms }) => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('Not logged in');

    const cycles = getLocalCycles();
    const newCycle: CycleData = {
      id: 'cycle-' + Math.random().toString(36).substring(2, 11),
      userId,
      startDate: data.startDate,
      endDate: data.endDate || undefined,
      flow: data.flow as 'light' | 'medium' | 'heavy',
      notes: data.notes || undefined,
      symptoms: data.symptoms || undefined,
      createdAt: new Date().toISOString()
    };

    cycles.push(newCycle);
    setLocalCycles(cycles);
    return newCycle;
  },

  updateCycle: async (id: string, data: Partial<CycleData>) => {
    const cycles = getLocalCycles();
    const idx = cycles.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Cycle not found');

    const updated = { ...cycles[idx], ...data } as CycleData;
    cycles[idx] = updated;
    setLocalCycles(cycles);
    return updated;
  },

  deleteCycle: async (id: string) => {
    const cycles = getLocalCycles();
    const filtered = cycles.filter(c => c.id !== id);
    setLocalCycles(filtered);
    return { success: true };
  },

  getFriends: async () => {
    const userId = getCurrentUserId();
    const friendships = getLocalFriendships();
    const users = getLocalUsers();

    const friendIds = friendships
      .filter(f => (f.requesterId === userId || f.addresseeId === userId) && f.status === 'accepted')
      .map(f => f.requesterId === userId ? f.addresseeId : f.requesterId);

    return users
      .filter(u => friendIds.includes(u.id))
      .map(u => ({ id: u.id, username: u.username, email: u.email }));
  },

  getFeed: async () => {
    const userId = getCurrentUserId();
    const friendships = getLocalFriendships();
    const cycles = getLocalCycles();
    const users = getLocalUsers();

    const friendIds = friendships
      .filter(f => (f.requesterId === userId || f.addresseeId === userId) && f.status === 'accepted')
      .map(f => f.requesterId === userId ? f.addresseeId : f.requesterId);

    return cycles
      .filter(c => friendIds.includes(c.userId))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(c => {
        const u = users.find(user => user.id === c.userId);
        return {
          ...c,
          user: u ? { id: u.id, username: u.username } : null
        };
      });
  },

  sendRequest: async (username: string) => {
    const userId = getCurrentUserId();
    const users = getLocalUsers();
    const target = users.find(u => u.username.toLowerCase() === username.toLowerCase());

    if (!target) {
      // If it's a test environment, let's create a custom dynamic mock user so the sister can add any friend she wants!
      const newMockUser: LocalUser = {
        id: 'mock-user-' + username.toLowerCase(),
        username: username,
        email: `${username.toLowerCase()}@example.com`,
        createdAt: new Date().toISOString()
      };
      users.push(newMockUser);
      setLocalUsers(users);

      const friendships = getLocalFriendships();
      const request: FriendRequest = {
        id: 'friendship-req-' + Math.random().toString(36).substring(2, 11),
        requesterId: userId,
        addresseeId: newMockUser.id,
        status: 'accepted' // Automatically accepted for a magical experience!
      };
      friendships.push(request);
      setLocalFriendships(friendships);

      // Give them a mock cycle log so their feed is interactive
      const cycles = getLocalCycles();
      cycles.push({
        id: 'mock-cycle-' + newMockUser.id,
        userId: newMockUser.id,
        startDate: new Date().toISOString().slice(0, 10),
        flow: 'medium',
        notes: 'Connected to CycleFlow! Happy tracking!',
        createdAt: new Date().toISOString()
      });
      setLocalCycles(cycles);

      return request;
    }

    if (target.id === userId) {
      throw { response: { data: { error: 'Cannot add yourself' } } };
    }

    const friendships = getLocalFriendships();
    const existing = friendships.find(
      f => (f.requesterId === userId && f.addresseeId === target.id) ||
           (f.requesterId === target.id && f.addresseeId === userId)
    );
    if (existing) {
      throw { response: { data: { error: 'Friend request already exists' } } };
    }

    const newRequest: FriendRequest = {
      id: 'friendship-req-' + Math.random().toString(36).substring(2, 11),
      requesterId: userId,
      addresseeId: target.id,
      status: 'pending'
    };
    friendships.push(newRequest);
    setLocalFriendships(friendships);
    return newRequest;
  },

  getRequests: async () => {
    const userId = getCurrentUserId();
    const friendships = getLocalFriendships();
    const users = getLocalUsers();

    return friendships
      .filter(f => f.addresseeId === userId && f.status === 'pending')
      .map(f => {
        const u = users.find(user => user.id === f.requesterId);
        return {
          ...f,
          requester: u ? { id: u.id, username: u.username } : undefined
        };
      });
  },

  acceptRequest: async (id: string) => {
    const friendships = getLocalFriendships();
    const idx = friendships.findIndex(f => f.id === id);
    if (idx === -1) throw new Error('Request not found');

    friendships[idx].status = 'accepted';
    setLocalFriendships(friendships);
    return friendships[idx];
  },

  removeFriend: async (id: string) => {
    const userId = getCurrentUserId();
    const friendships = getLocalFriendships();

    const filtered = friendships.filter(
      f => !(f.status === 'accepted' && 
            ((f.requesterId === userId && f.addresseeId === id) || 
             (f.requesterId === id && f.addresseeId === userId)))
    );

    setLocalFriendships(filtered);
    return { success: true };
  },

  // Gemini AI Client Fetch Integration
  chatWithDoctor: async (
    message: string,
    history: { role: 'user' | 'model'; parts: { text: string }[] }[],
    systemInstruction: string
  ): Promise<string> => {
    // Look up key in local storage first, then default to process.env.GEMINI_API_KEY
    const apiKey = localStorage.getItem('gemini_api_key') || (process.env.GEMINI_API_KEY || '');
    if (!apiKey) {
      throw new Error('No API key configured.');
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const formattedContents = [
      ...history,
      {
        role: 'user',
        parts: [{ text: message }]
      }
    ];

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: formattedContents,
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`API call failed: ${errText}`);
    }

    const resJson = await response.json();
    return resJson.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
  }
};
