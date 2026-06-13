import { Expense, ExpenseCategory, Group, Balance } from '@/types/expense';

export function mapApiExpense(expense: any): Expense {
  return {
    id: expense.id,
    description: expense.description,
    amount: Number(expense.amount),
    paidBy: {
      id: expense.paid_by_profile?.id || expense.paid_by,
      name: expense.paid_by_profile?.full_name || 'Unknown',
      email: '',
      avatar: expense.paid_by_profile?.avatar_url,
    },
    groupId: expense.group_id,
    splits: (expense.splits || []).map((s: any) => ({
      userId: s.user?.id || s.user_id,
      amount: Number(s.amount),
      paid: s.paid ?? false,
    })),
    category: normalizeCategory(expense.category),
    createdAt: new Date(expense.expense_date || expense.created_at),
    notes: expense.notes,
  };
}

function normalizeCategory(category: string): ExpenseCategory {
  const map: Record<string, ExpenseCategory> = {
    food: 'food',
    'food & dining': 'food',
    transport: 'transport',
    transportation: 'transport',
    utilities: 'utilities',
    entertainment: 'entertainment',
    shopping: 'shopping',
    rent: 'rent',
    travel: 'travel',
    healthcare: 'other',
    other: 'other',
  };
  return map[category?.toLowerCase()] || 'other';
}

export function mapApiGroup(group: any): Group {
  return {
    id: group.id,
    name: group.name,
    members: (group.members || []).map((m: any) => ({
      id: m.user?.id || m.user_id || m.id,
      name: m.user?.full_name || 'Unknown',
      email: '',
      avatar: m.user?.avatar_url,
    })),
    createdAt: new Date(group.created_at),
    totalExpenses: group.total_expenses || 0,
  };
}

export function mapFriendBalance(b: any): Balance {
  return {
    userId: b.userId,
    userName: b.userName,
    amount: b.amount,
  };
}
