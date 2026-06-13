import {
  getDb,
  saveDb,
  requireUserId,
  getCurrentUserId,
  getProfile,
  profileRef,
  signUp,
  signIn,
  signOut,
  getSessionUser,
  logActivity,
  enrichExpense,
  enrichGroup,
  toAppUser,
} from '@/lib/localDb';

export {
  signUp,
  signIn,
  signOut,
  getSessionUser,
  toAppUser,
};

export interface UpdateProfileInput {
  full_name?: string;
  avatar_url?: string;
}

export const profileService = {
  async getMyProfile() {
    const userId = requireUserId();
    const profile = getProfile(userId);
    if (!profile) throw new Error('Profile not found');
    return profile;
  },

  async getProfileById(id: string) {
    const profile = getProfile(id);
    if (!profile) throw new Error('Profile not found');
    return profile;
  },

  async updateMyProfile(input: { full_name?: string; avatar_url?: string }) {
    const userId = requireUserId();
    const db = getDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new Error('Profile not found');
    if (input.full_name) user.full_name = input.full_name;
    if (input.avatar_url !== undefined) user.avatar_url = input.avatar_url;
    saveDb(db);
    return getProfile(userId);
  },

  async searchProfiles(query: string) {
    if (query.length < 2) return [];
    const userId = requireUserId();
    const q = query.toLowerCase();
    return getDb()
      .users.filter(
        (u) =>
          u.id !== userId &&
          (u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
      )
      .slice(0, 10)
      .map((u) => ({ id: u.id, full_name: u.full_name, avatar_url: u.avatar_url || '' }));
  },
};

export interface CreateGroupInput {
  name: string;
  description?: string;
  memberIds?: string[];
}

export const groupService = {
  async getMyGroups() {
    const userId = requireUserId();
    const db = getDb();
    const groupIds = db.group_members.filter((m) => m.user_id === userId).map((m) => m.group_id);
    return db.groups
      .filter((g) => groupIds.includes(g.id))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(enrichGroup);
  },

  async getGroupById(id: string) {
    const group = getDb().groups.find((g) => g.id === id);
    if (!group) throw new Error('Group not found');
    return enrichGroup(group);
  },

  async createGroup(input: CreateGroupInput) {
    const userId = requireUserId();
    const db = getDb();
    const group = {
      id: crypto.randomUUID(),
      name: input.name,
      description: input.description,
      created_by: userId,
      created_at: new Date().toISOString(),
    };
    db.groups.push(group);
    const memberIds = new Set([userId, ...(input.memberIds || [])]);
    memberIds.forEach((uid) => {
      db.group_members.push({
        id: crypto.randomUUID(),
        group_id: group.id,
        user_id: uid,
        joined_at: new Date().toISOString(),
      });
    });
    logActivity(userId, 'group_created', 'group', group.id, group.id, { name: group.name });
    saveDb(db);
    return group;
  },

  async updateGroup(input: { id: string; name?: string; description?: string }) {
    const db = getDb();
    const group = db.groups.find((g) => g.id === input.id);
    if (!group) throw new Error('Group not found');
    if (input.name) group.name = input.name;
    if (input.description !== undefined) group.description = input.description;
    group.updated_at = new Date().toISOString();
    saveDb(db);
    return group;
  },

  async deleteGroup(id: string) {
    const db = getDb();
    db.groups = db.groups.filter((g) => g.id !== id);
    db.group_members = db.group_members.filter((m) => m.group_id !== id);
    db.expenses = db.expenses.filter((e) => e.group_id !== id);
    saveDb(db);
  },

  async addMember(groupId: string, userId: string) {
    const db = getDb();
    if (db.group_members.some((m) => m.group_id === groupId && m.user_id === userId)) {
      return db.group_members.find((m) => m.group_id === groupId && m.user_id === userId);
    }
    const member = {
      id: crypto.randomUUID(),
      group_id: groupId,
      user_id: userId,
      joined_at: new Date().toISOString(),
    };
    db.group_members.push(member);
    saveDb(db);
    return member;
  },

  async removeMember(groupId: string, userId: string) {
    const db = getDb();
    db.group_members = db.group_members.filter(
      (m) => !(m.group_id === groupId && m.user_id === userId)
    );
    saveDb(db);
  },

  async getGroupMembers(groupId: string) {
    return getDb()
      .group_members.filter((m) => m.group_id === groupId)
      .map((m) => ({ id: m.id, user: profileRef(m.user_id) }));
  },
};

export interface CreateExpenseInput {
  description: string;
  amount: number;
  category: string;
  groupId?: string;
  notes?: string;
  expenseDate?: Date;
  splits: { userId: string; amount: number }[];
}

export interface UpdateExpenseInput {
  id: string;
  description?: string;
  amount?: number;
  category?: string;
  notes?: string;
  expenseDate?: Date;
}

export const expenseService = {
  async getMyExpenses() {
    const userId = requireUserId();
    const db = getDb();
    const myGroupIds = db.group_members.filter((m) => m.user_id === userId).map((m) => m.group_id);
    return db.expenses
      .filter(
        (e) =>
          e.paid_by === userId ||
          db.expense_splits.some((s) => s.expense_id === e.id && s.user_id === userId) ||
          (e.group_id && myGroupIds.includes(e.group_id))
      )
      .sort((a, b) => b.expense_date.localeCompare(a.expense_date))
      .map(enrichExpense);
  },

  async getGroupExpenses(groupId: string) {
    return getDb()
      .expenses.filter((e) => e.group_id === groupId)
      .sort((a, b) => b.expense_date.localeCompare(a.expense_date))
      .map(enrichExpense);
  },

  async getExpenseById(id: string) {
    const expense = getDb().expenses.find((e) => e.id === id);
    if (!expense) throw new Error('Expense not found');
    return enrichExpense(expense);
  },

  async createExpense(input: CreateExpenseInput) {
    const userId = requireUserId();
    const db = getDb();
    const expense = {
      id: crypto.randomUUID(),
      description: input.description,
      amount: input.amount,
      category: input.category,
      group_id: input.groupId,
      notes: input.notes,
      expense_date: (input.expenseDate || new Date()).toISOString(),
      paid_by: userId,
      created_at: new Date().toISOString(),
    };
    db.expenses.push(expense);
    input.splits.forEach((split) => {
      db.expense_splits.push({
        id: crypto.randomUUID(),
        expense_id: expense.id,
        user_id: split.userId,
        amount: split.amount,
        paid: split.userId === userId,
        created_at: new Date().toISOString(),
      });
    });
    logActivity(userId, 'expense_created', 'expense', expense.id, input.groupId, {
      description: expense.description,
      amount: expense.amount,
    });
    saveDb(db);
    return expense;
  },

  async updateExpense(input: {
    id: string;
    description?: string;
    amount?: number;
    category?: string;
    notes?: string;
    expenseDate?: Date;
  }) {
    const db = getDb();
    const expense = db.expenses.find((e) => e.id === input.id);
    if (!expense) throw new Error('Expense not found');
    if (input.description) expense.description = input.description;
    if (input.amount) expense.amount = input.amount;
    if (input.category) expense.category = input.category;
    if (input.notes !== undefined) expense.notes = input.notes;
    if (input.expenseDate) expense.expense_date = input.expenseDate.toISOString();
    expense.updated_at = new Date().toISOString();
    saveDb(db);
    return expense;
  },

  async deleteExpense(id: string) {
    const userId = requireUserId();
    const db = getDb();
    const expense = db.expenses.find((e) => e.id === id);
    if (!expense) throw new Error('Expense not found');
    if (expense.paid_by !== userId) throw new Error('You can only delete expenses you created');
    db.expenses = db.expenses.filter((e) => e.id !== id);
    db.expense_splits = db.expense_splits.filter((s) => s.expense_id !== id);
    saveDb(db);
  },

  async markSplitAsPaid(splitId: string) {
    const db = getDb();
    const split = db.expense_splits.find((s) => s.id === splitId);
    if (!split) throw new Error('Split not found');
    split.paid = true;
    saveDb(db);
    return split;
  },

  async getBalances() {
    const balances = await balanceService.getFriendBalances();
    return Object.fromEntries(balances.map((b) => [b.userId, b.amount]));
  },
};

export interface Balance {
  userId: string;
  userName: string;
  userAvatar: string;
  amount: number;
}

export interface OverallBalance {
  totalOwed: number;
  totalOwe: number;
  netBalance: number;
}

export interface GroupBalance {
  groupId: string;
  groupName: string;
  balances: Balance[];
  totalOwed: number;
  totalOwe: number;
}

export const balanceService = {
  async getOverallBalance() {
    const userId = requireUserId();
    const db = getDb();
    let totalOwe = 0;
    let totalOwed = 0;

    db.expense_splits
      .filter((s) => s.user_id === userId && !s.paid)
      .forEach((split) => {
        const expense = db.expenses.find((e) => e.id === split.expense_id);
        if (expense && expense.paid_by !== userId) totalOwe += split.amount;
      });

    db.expenses
      .filter((e) => e.paid_by === userId)
      .forEach((expense) => {
        db.expense_splits
          .filter((s) => s.expense_id === expense.id && s.user_id !== userId && !s.paid)
          .forEach((split) => {
            totalOwed += split.amount;
          });
      });

    return { totalOwed, totalOwe, netBalance: totalOwed - totalOwe };
  },

  async getFriendBalances(): Promise<Balance[]> {
    const userId = requireUserId();
    const db = getDb();
    const balanceMap = new Map<string, number>();

    db.expense_splits
      .filter((s) => s.user_id === userId && !s.paid)
      .forEach((split) => {
        const expense = db.expenses.find((e) => e.id === split.expense_id);
        if (expense && expense.paid_by !== userId) {
          balanceMap.set(expense.paid_by, (balanceMap.get(expense.paid_by) || 0) - split.amount);
        }
      });

    db.expenses
      .filter((e) => e.paid_by === userId)
      .forEach((expense) => {
        db.expense_splits
          .filter((s) => s.expense_id === expense.id && s.user_id !== userId && !s.paid)
          .forEach((split) => {
            balanceMap.set(split.user_id, (balanceMap.get(split.user_id) || 0) + split.amount);
          });
      });

    return Array.from(balanceMap.entries())
      .filter(([, amount]) => Math.abs(amount) > 0.01)
      .map(([uid, amount]) => {
        const p = profileRef(uid);
        return { userId: uid, userName: p.full_name, userAvatar: p.avatar_url, amount };
      })
      .sort((a, b) => b.amount - a.amount);
  },

  async getGroupBalances() {
    const userId = requireUserId();
    const db = getDb();
    const myGroupIds = db.group_members.filter((m) => m.user_id === userId).map((m) => m.group_id);
    const results = [];

    for (const groupId of myGroupIds) {
      const group = db.groups.find((g) => g.id === groupId);
      if (!group) continue;
      const balanceMap = new Map<string, number>();

      db.expense_splits
        .filter((s) => s.user_id === userId && !s.paid)
        .forEach((split) => {
          const expense = db.expenses.find((e) => e.id === split.expense_id);
          if (expense?.group_id === groupId && expense.paid_by !== userId) {
            balanceMap.set(expense.paid_by, (balanceMap.get(expense.paid_by) || 0) - split.amount);
          }
        });

      db.expenses
        .filter((e) => e.paid_by === userId && e.group_id === groupId)
        .forEach((expense) => {
          db.expense_splits
            .filter((s) => s.expense_id === expense.id && s.user_id !== userId && !s.paid)
            .forEach((split) => {
              balanceMap.set(split.user_id, (balanceMap.get(split.user_id) || 0) + split.amount);
            });
        });

      const balances: Balance[] = [];
      let totalOwed = 0;
      let totalOwe = 0;
      balanceMap.forEach((amount, uid) => {
        if (Math.abs(amount) > 0.01) {
          const p = profileRef(uid);
          balances.push({ userId: uid, userName: p.full_name, userAvatar: p.avatar_url, amount });
          if (amount > 0) totalOwed += amount;
          else totalOwe += Math.abs(amount);
        }
      });

      if (balances.length > 0) {
        results.push({ groupId, groupName: group.name, balances, totalOwed, totalOwe });
      }
    }
    return results;
  },

  async getBalanceWithPerson(personId: string): Promise<Balance | null> {
    const balances = await this.getFriendBalances();
    return balances.find((b) => b.userId === personId) || null;
  },
};

export interface CreateSettlementInput {
  toUserId: string;
  amount: number;
  notes?: string;
  groupId?: string;
}

export interface Settlement {
  id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number;
  settled_at: string;
  notes?: string;
}

export const settlementService = {
  async createSettlement(input: { toUserId: string; amount: number; notes?: string; groupId?: string }) {
    const userId = requireUserId();
    const db = getDb();
    const settlement = {
      id: crypto.randomUUID(),
      from_user_id: userId,
      to_user_id: input.toUserId,
      amount: input.amount,
      notes: input.notes,
      settled_at: new Date().toISOString(),
    };
    db.settlements.push(settlement);

    let remaining = input.amount;
    const splits = db.expense_splits
      .filter((s) => {
        if (s.user_id !== userId || s.paid) return false;
        const expense = db.expenses.find((e) => e.id === s.expense_id);
        if (!expense || expense.paid_by !== input.toUserId) return false;
        if (input.groupId && expense.group_id !== input.groupId) return false;
        return true;
      })
      .sort((a, b) => a.created_at.localeCompare(b.created_at));

    for (const split of splits) {
      if (remaining <= 0) break;
      if (split.amount <= remaining) {
        split.paid = true;
        remaining -= split.amount;
      } else {
        split.amount -= remaining;
        remaining = 0;
      }
    }

    logActivity(userId, 'settlement_created', 'settlement', settlement.id, input.groupId, {
      amount: input.amount,
    });
    saveDb(db);
    return settlement;
  },

  async settleUpFull(personId: string, amount: number, notes?: string) {
    return this.createSettlement({ toUserId: personId, amount, notes });
  },

  async settleUpPartial(personId: string, amount: number, notes?: string) {
    return this.createSettlement({ toUserId: personId, amount, notes });
  },

  async settleUpInGroup(personId: string, groupId: string, amount: number, notes?: string) {
    return this.createSettlement({ toUserId: personId, amount, notes, groupId });
  },

  async getMySettlements() {
    const userId = requireUserId();
    return getDb()
      .settlements.filter((s) => s.from_user_id === userId || s.to_user_id === userId)
      .sort((a, b) => b.settled_at.localeCompare(a.settled_at));
  },

  async getSettlementsWithPerson(personId: string) {
    const userId = requireUserId();
    return getDb().settlements.filter(
      (s) =>
        (s.from_user_id === userId && s.to_user_id === personId) ||
        (s.from_user_id === personId && s.to_user_id === userId)
    );
  },
};

export interface Friend {
  id: string;
  user_id: string;
  friend_id: string;
  status: 'pending' | 'accepted' | 'blocked';
  created_at: string;
}

export const friendService = {
  searchProfiles: profileService.searchProfiles,

  async getMyFriends() {
    const userId = requireUserId();
    return getDb()
      .friends.filter(
        (f) =>
          (f.user_id === userId || f.friend_id === userId) && f.status === 'accepted'
      )
      .map((f) => {
        const friendId = f.user_id === userId ? f.friend_id : f.user_id;
        return { ...f, friend_profile: profileRef(friendId) };
      });
  },

  async getPeopleWithExpenses() {
    const userId = requireUserId();
    const db = getDb();
    const ids = new Set<string>();

    db.expense_splits.forEach((split) => {
      const expense = db.expenses.find((e) => e.id === split.expense_id);
      if (!expense) return;
      if (expense.paid_by === userId && split.user_id !== userId) ids.add(split.user_id);
      if (split.user_id === userId && expense.paid_by !== userId) ids.add(expense.paid_by);
    });

    return Array.from(ids).map((id) => profileRef(id));
  },

  async sendFriendRequest(friendId: string) {
    const userId = requireUserId();
    const db = getDb();
    const existing = db.friends.find(
      (f) =>
        (f.user_id === userId && f.friend_id === friendId) ||
        (f.user_id === friendId && f.friend_id === userId)
    );
    if (existing) throw new Error('Friend request already exists');
    const record = {
      id: crypto.randomUUID(),
      user_id: userId,
      friend_id: friendId,
      status: 'accepted' as const,
      created_at: new Date().toISOString(),
    };
    db.friends.push(record);
    saveDb(db);
    return record;
  },

  async acceptFriendRequest(requestId: string) {
    const db = getDb();
    const req = db.friends.find((f) => f.id === requestId);
    if (!req) throw new Error('Request not found');
    req.status = 'accepted';
    saveDb(db);
    return req;
  },

  async removeFriend(friendId: string) {
    const userId = requireUserId();
    const db = getDb();
    db.friends = db.friends.filter(
      (f) =>
        !(
          (f.user_id === userId && f.friend_id === friendId) ||
          (f.user_id === friendId && f.friend_id === userId)
        )
    );
    saveDb(db);
  },

  async getPendingRequests() {
    const userId = requireUserId();
    return getDb()
      .friends.filter((f) => f.friend_id === userId && f.status === 'pending')
      .map((f) => ({ ...f, friend_profile: profileRef(f.user_id) }));
  },
};

export type ActionType =
  | 'expense_created'
  | 'expense_updated'
  | 'expense_deleted'
  | 'settlement_created'
  | 'friend_added'
  | 'friend_removed'
  | 'group_created'
  | 'group_updated'
  | 'group_member_added'
  | 'group_member_removed';

export type EntityType = 'expense' | 'settlement' | 'friend' | 'group' | 'group_member';

export interface ActivityLog {
  id: string;
  user_id: string;
  action_type: ActionType;
  entity_type: EntityType;
  entity_id?: string;
  group_id?: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export const activityService = {
  async getMyActivity(limit = 50) {
    const userId = requireUserId();
    return getDb()
      .activity_logs.filter((l) => l.user_id === userId)
      .slice(0, limit)
      .map((l) => ({ ...l, user: profileRef(l.user_id) }));
  },

  async getGroupActivity(groupId: string, limit = 50) {
    return getDb()
      .activity_logs.filter((l) => l.group_id === groupId)
      .slice(0, limit)
      .map((l) => ({ ...l, user: profileRef(l.user_id) }));
  },

  async getAllVisibleActivity(limit = 100) {
    const userId = requireUserId();
    const db = getDb();
    const myGroupIds = db.group_members.filter((m) => m.user_id === userId).map((m) => m.group_id);
    return db.activity_logs
      .filter((l) => l.user_id === userId || (l.group_id && myGroupIds.includes(l.group_id)))
      .slice(0, limit)
      .map((l) => ({
        ...l,
        user: profileRef(l.user_id),
        group: l.group_id ? db.groups.find((g) => g.id === l.group_id) : undefined,
      }));
  },

  async getEntityActivity(entityType: string, entityId: string) {
    return getDb()
      .activity_logs.filter((l) => l.entity_type === entityType && l.entity_id === entityId)
      .map((l) => ({ ...l, user: profileRef(l.user_id) }));
  },

  formatActivity(log: { action_type: string; metadata: Record<string, unknown>; user?: { full_name: string } }) {
    const name = log.user?.full_name || 'Someone';
    switch (log.action_type) {
      case 'expense_created':
        return `${name} added expense "${log.metadata.description}" for ₹${log.metadata.amount}`;
      case 'group_created':
        return `${name} created group "${log.metadata.name}"`;
      case 'settlement_created':
        return `${name} recorded a settlement of ₹${log.metadata.amount}`;
      default:
        return `${name} performed ${log.action_type.replace(/_/g, ' ')}`;
    }
  },

  getActivityIcon() {
    return 'activity';
  },

  getActivityColor() {
    return 'primary';
  },
};

// Re-export enhanced expense service logic
export type SplitType = 'equal' | 'exact' | 'percentage' | 'shares';

export interface SplitParticipant {
  userId: string;
  userName?: string;
  userAvatar?: string;
  amount?: number;
  percentage?: number;
  shares?: number;
}

export const expenseServiceEnhanced = {
  calculateSplits(amount: number, splitType: SplitType, participants: SplitParticipant[]) {
    const splits: { userId: string; amount: number }[] = [];
    switch (splitType) {
      case 'equal':
        participants.forEach((p) =>
          splits.push({ userId: p.userId, amount: parseFloat((amount / participants.length).toFixed(2)) })
        );
        break;
      case 'exact':
        participants.forEach((p) => splits.push({ userId: p.userId, amount: p.amount || 0 }));
        break;
      case 'percentage':
        participants.forEach((p) =>
          splits.push({
            userId: p.userId,
            amount: parseFloat(((amount * (p.percentage || 0)) / 100).toFixed(2)),
          })
        );
        break;
      case 'shares': {
        const totalShares = participants.reduce((s, p) => s + (p.shares || 0), 0);
        participants.forEach((p) =>
          splits.push({
            userId: p.userId,
            amount: parseFloat(((amount * (p.shares || 0)) / totalShares).toFixed(2)),
          })
        );
        break;
      }
    }
    const totalSplit = splits.reduce((s, x) => s + x.amount, 0);
    const diff = amount - totalSplit;
    if (Math.abs(diff) > 0.01 && splits.length > 0) {
      splits[0].amount = parseFloat((splits[0].amount + diff).toFixed(2));
    }
    return splits;
  },

  validateSplits(amount: number, splitType: SplitType, participants: SplitParticipant[]) {
    if (participants.length === 0) return { valid: false, error: 'At least one participant is required' };
    if (splitType === 'exact') {
      const total = participants.reduce((s, p) => s + (p.amount || 0), 0);
      if (Math.abs(total - amount) > 0.01)
        return { valid: false, error: `Exact amounts must equal total (₹${amount})` };
    }
    if (splitType === 'percentage') {
      const total = participants.reduce((s, p) => s + (p.percentage || 0), 0);
      if (Math.abs(total - 100) > 0.01) return { valid: false, error: 'Percentages must add up to 100%' };
    }
    return { valid: true };
  },

  async createExpense(input: {
    description: string;
    amount: number;
    category: string;
    groupId?: string;
    notes?: string;
    expenseDate?: Date;
    paidBy?: string;
    splitType: SplitType;
    participants: SplitParticipant[];
  }) {
    const validation = this.validateSplits(input.amount, input.splitType, input.participants);
    if (!validation.valid) throw new Error(validation.error);
    const splits = this.calculateSplits(input.amount, input.splitType, input.participants);
    const userId = requireUserId();
    const paidBy = input.paidBy || userId;
    const db = getDb();
    const expense = {
      id: crypto.randomUUID(),
      description: input.description,
      amount: input.amount,
      category: input.category,
      group_id: input.groupId,
      notes: input.notes,
      expense_date: (input.expenseDate || new Date()).toISOString(),
      paid_by: paidBy,
      created_at: new Date().toISOString(),
    };
    db.expenses.push(expense);
    splits.forEach((split) => {
      db.expense_splits.push({
        id: crypto.randomUUID(),
        expense_id: expense.id,
        user_id: split.userId,
        amount: split.amount,
        paid: split.userId === paidBy,
        created_at: new Date().toISOString(),
      });
    });
    logActivity(userId, 'expense_created', 'expense', expense.id, input.groupId, {
      description: expense.description,
      amount: expense.amount,
    });
    saveDb(db);
    return expense;
  },

  async updateExpense(input: {
    id: string;
    amount?: number;
    splitType?: SplitType;
    participants?: SplitParticipant[];
    description?: string;
    category?: string;
    notes?: string;
    expenseDate?: Date;
  }) {
    await expenseService.updateExpense(input);
    if (input.participants && input.splitType) {
      const db = getDb();
      const expense = db.expenses.find((e) => e.id === input.id);
      if (!expense) throw new Error('Expense not found');
      const amount = input.amount || expense.amount;
      const splits = this.calculateSplits(amount, input.splitType, input.participants);
      db.expense_splits = db.expense_splits.filter((s) => s.expense_id !== input.id);
      splits.forEach((split) => {
        db.expense_splits.push({
          id: crypto.randomUUID(),
          expense_id: input.id,
          user_id: split.userId,
          amount: split.amount,
          paid: split.userId === expense.paid_by,
          created_at: new Date().toISOString(),
        });
      });
      saveDb(db);
    }
    return getDb().expenses.find((e) => e.id === input.id);
  },

  deleteExpense: expenseService.deleteExpense,
  getMyExpenses: expenseService.getMyExpenses,
  getGroupExpenses: expenseService.getGroupExpenses,
  getExpenseById: expenseService.getExpenseById,
};
