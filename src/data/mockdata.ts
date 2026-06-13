import { User, Group, Expense, Balance } from '@/types/expense';

export const currentUser: User = {
  id: '1',
  name: 'You',
  email: 'you@example.com',
};

export const mockUsers: User[] = [
  currentUser,
  { id: '2', name: 'Sarah Chen', email: 'sarah@example.com' },
  { id: '3', name: 'Mike Johnson', email: 'mike@example.com' },
  { id: '4', name: 'Emma Wilson', email: 'emma@example.com' },
  { id: '5', name: 'Alex Kumar', email: 'alex@example.com' },
];

export const mockGroups: Group[] = [
  {
    id: 'g1',
    name: 'Apartment',
    members: [mockUsers[0], mockUsers[1], mockUsers[2]],
    createdAt: new Date('2024-01-15'),
    totalExpenses: 2450.00,
  },
  {
    id: 'g2',
    name: 'Trip to Goa',
    members: [mockUsers[0], mockUsers[1], mockUsers[3], mockUsers[4]],
    createdAt: new Date('2024-06-01'),
    totalExpenses: 15200.00,
  },
  {
    id: 'g3',
    name: 'Office Lunch',
    members: [mockUsers[0], mockUsers[2], mockUsers[4]],
    createdAt: new Date('2024-09-01'),
    totalExpenses: 890.00,
  },
];

export const mockExpenses: Expense[] = [
  {
    id: 'e1',
    description: 'Grocery Shopping',
    amount: 156.50,
    paidBy: mockUsers[1],
    groupId: 'g1',
    splits: [
      { userId: '1', amount: 52.17, paid: false },
      { userId: '2', amount: 52.17, paid: true },
      { userId: '3', amount: 52.16, paid: false },
    ],
    category: 'food',
    createdAt: new Date('2024-12-28'),
  },
  {
    id: 'e2',
    description: 'Electricity Bill',
    amount: 89.00,
    paidBy: currentUser,
    groupId: 'g1',
    splits: [
      { userId: '1', amount: 29.67, paid: true },
      { userId: '2', amount: 29.67, paid: false },
      { userId: '3', amount: 29.66, paid: false },
    ],
    category: 'utilities',
    createdAt: new Date('2024-12-25'),
  },
  {
    id: 'e3',
    description: 'Beach Resort Booking',
    amount: 8500.00,
    paidBy: mockUsers[3],
    groupId: 'g2',
    splits: [
      { userId: '1', amount: 2125.00, paid: false },
      { userId: '2', amount: 2125.00, paid: false },
      { userId: '4', amount: 2125.00, paid: true },
      { userId: '5', amount: 2125.00, paid: false },
    ],
    category: 'travel',
    createdAt: new Date('2024-12-20'),
  },
  {
    id: 'e4',
    description: 'Team Lunch',
    amount: 245.00,
    paidBy: currentUser,
    groupId: 'g3',
    splits: [
      { userId: '1', amount: 81.67, paid: true },
      { userId: '3', amount: 81.67, paid: false },
      { userId: '5', amount: 81.66, paid: false },
    ],
    category: 'food',
    createdAt: new Date('2024-12-27'),
  },
  {
    id: 'e5',
    description: 'Uber to Airport',
    amount: 45.00,
    paidBy: mockUsers[4],
    groupId: 'g2',
    splits: [
      { userId: '1', amount: 11.25, paid: false },
      { userId: '2', amount: 11.25, paid: false },
      { userId: '4', amount: 11.25, paid: false },
      { userId: '5', amount: 11.25, paid: true },
    ],
    category: 'transport',
    createdAt: new Date('2024-12-22'),
  },
];

export const mockBalances: Balance[] = [
  { userId: '2', userName: 'Sarah Chen', amount: -52.17 },
  { userId: '3', userName: 'Mike Johnson', amount: 111.33 },
  { userId: '4', userName: 'Emma Wilson', amount: -2125.00 },
  { userId: '5', userName: 'Alex Kumar', amount: 70.41 },
];

export const calculateTotalBalance = (balances: Balance[]): number => {
  return balances.reduce((sum, b) => sum + b.amount, 0);
};

export const getTotalOwed = (balances: Balance[]): number => {
  return balances.filter(b => b.amount > 0).reduce((sum, b) => sum + b.amount, 0);
};

export const getTotalOwe = (balances: Balance[]): number => {
  return Math.abs(balances.filter(b => b.amount < 0).reduce((sum, b) => sum + b.amount, 0));
};
