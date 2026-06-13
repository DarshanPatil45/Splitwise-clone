const DB_KEY = 'splitwise_db';
const SESSION_KEY = 'splitwise_session';
export const DATA_CHANGE_EVENT = 'splitwise-data-change';

function genId() {
  return crypto.randomUUID();
}

export interface StoredUser {
  id: string;
  email: string;
  password: string;
  full_name: string;
  avatar_url?: string;
  created_at: string;
}

export interface AppUser {
  id: string;
  email: string;
  user_metadata: { full_name?: string; avatar_url?: string };
}

interface LocalDatabase {
  users: StoredUser[];
  groups: Array<{
    id: string;
    name: string;
    description?: string;
    created_by: string;
    created_at: string;
    updated_at?: string;
  }>;
  group_members: Array<{ id: string; group_id: string; user_id: string; joined_at: string }>;
  expenses: Array<{
    id: string;
    description: string;
    amount: number;
    category: string;
    paid_by: string;
    group_id?: string;
    notes?: string;
    expense_date: string;
    created_at: string;
    updated_at?: string;
  }>;
  expense_splits: Array<{
    id: string;
    expense_id: string;
    user_id: string;
    amount: number;
    paid: boolean;
    created_at: string;
  }>;
  settlements: Array<{
    id: string;
    from_user_id: string;
    to_user_id: string;
    amount: number;
    notes?: string;
    settled_at: string;
  }>;
  friends: Array<{
    id: string;
    user_id: string;
    friend_id: string;
    status: 'pending' | 'accepted' | 'blocked';
    created_at: string;
  }>;
  activity_logs: Array<{
    id: string;
    user_id: string;
    action_type: string;
    entity_type: string;
    entity_id?: string;
    group_id?: string;
    metadata: Record<string, unknown>;
    created_at: string;
  }>;
}

function emptyDb(): LocalDatabase {
  return {
    users: [],
    groups: [],
    group_members: [],
    expenses: [],
    expense_splits: [],
    settlements: [],
    friends: [],
    activity_logs: [],
  };
}

export function getDb(): LocalDatabase {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return emptyDb();
    return JSON.parse(raw) as LocalDatabase;
  } catch {
    return emptyDb();
  }
}

export function saveDb(db: LocalDatabase) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  window.dispatchEvent(new CustomEvent(DATA_CHANGE_EVENT));
}

export function getCurrentUserId(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

export function requireUserId(): string {
  const id = getCurrentUserId();
  if (!id) throw new Error('Not authenticated');
  return id;
}

export function toAppUser(u: StoredUser): AppUser {
  return {
    id: u.id,
    email: u.email,
    user_metadata: { full_name: u.full_name, avatar_url: u.avatar_url },
  };
}

export function getProfile(userId: string) {
  const user = getDb().users.find((u) => u.id === userId);
  if (!user) return null;
  return {
    id: user.id,
    full_name: user.full_name,
    avatar_url: user.avatar_url || '',
    created_at: user.created_at,
  };
}

export function profileRef(userId: string) {
  const p = getProfile(userId);
  return p
    ? { id: p.id, full_name: p.full_name, avatar_url: p.avatar_url }
    : { id: userId, full_name: 'Unknown', avatar_url: '' };
}

// ─── Auth ───────────────────────────────────────────────────────────────────

export function signUp(email: string, password: string, fullName: string): AppUser {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  if (db.users.some((u) => u.email === normalized)) {
    throw new Error('This email is already registered. Please sign in instead.');
  }
  const user: StoredUser = {
    id: genId(),
    email: normalized,
    password,
    full_name: fullName.trim() || normalized.split('@')[0],
    created_at: new Date().toISOString(),
  };
  db.users.push(user);
  saveDb(db);
  localStorage.setItem(SESSION_KEY, user.id);
  return toAppUser(user);
}

export function signIn(email: string, password: string): AppUser {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email === normalized);
  if (!user || user.password !== password) {
    throw new Error('Invalid email or password. Please try again.');
  }
  localStorage.setItem(SESSION_KEY, user.id);
  return toAppUser(user);
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

export function getSessionUser(): AppUser | null {
  const id = getCurrentUserId();
  if (!id) return null;
  const user = getDb().users.find((u) => u.id === id);
  return user ? toAppUser(user) : null;
}

export function logActivity(
  userId: string,
  actionType: string,
  entityType: string,
  entityId?: string,
  groupId?: string,
  metadata: Record<string, unknown> = {}
) {
  const db = getDb();
  db.activity_logs.unshift({
    id: genId(),
    user_id: userId,
    action_type: actionType,
    entity_type: entityType,
    entity_id: entityId,
    group_id: groupId,
    metadata,
    created_at: new Date().toISOString(),
  });
  if (db.activity_logs.length > 200) db.activity_logs.length = 200;
  saveDb(db);
}

export function enrichExpense(expense: LocalDatabase['expenses'][0]) {
  const db = getDb();
  const group = expense.group_id ? db.groups.find((g) => g.id === expense.group_id) : null;
  const splits = db.expense_splits
    .filter((s) => s.expense_id === expense.id)
    .map((s) => ({
      ...s,
      user: profileRef(s.user_id),
    }));
  return {
    ...expense,
    paid_by_profile: profileRef(expense.paid_by),
    group: group ? { id: group.id, name: group.name } : null,
    splits,
  };
}

export function enrichGroup(group: LocalDatabase['groups'][0]) {
  const db = getDb();
  const members = db.group_members
    .filter((m) => m.group_id === group.id)
    .map((m) => ({
      id: m.id,
      user: profileRef(m.user_id),
    }));
  return {
    ...group,
    created_by_profile: profileRef(group.created_by),
    members,
  };
}

export type { LocalDatabase };
