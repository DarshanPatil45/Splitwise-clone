export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Group {
  id: string;
  name: string;
  members: User[];
  createdAt: Date;
  totalExpenses: number;
}

export interface GroupMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface ExpenseSplit {
  userId: string;
  amount: number;
  paid: boolean;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: User;
  groupId?: string;
  splits: ExpenseSplit[];
  category: ExpenseCategory;
  createdAt: Date;
  notes?: string;
}

export type ExpenseCategory = 
  | 'food'
  | 'transport'
  | 'utilities'
  | 'entertainment'
  | 'shopping'
  | 'rent'
  | 'travel'
  | 'other';

export interface Balance {
  userId: string;
  userName: string;
  amount: number; // positive = they owe you, negative = you owe them
}

export interface Settlement {
  id: string;
  from: User;
  to: User;
  amount: number;
  settledAt: Date;
}