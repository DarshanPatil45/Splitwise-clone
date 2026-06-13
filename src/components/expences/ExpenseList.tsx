import { Expense } from '@/types/expense';
import { ExpenseItem } from './ExpenseItem';

interface ExpenseListProps {
  expenses: Expense[];
  currentUserId: string;
  title?: string;
}

export function ExpenseList({ expenses, currentUserId, title = 'Recent Expenses' }: ExpenseListProps) {
  const sortedExpenses = [...expenses].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h3 className="font-bold text-foreground text-xl">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1">Manage your recent transactions</p>
      </div>
      <div className="space-y-3">
        {sortedExpenses.map((expense, index) => (
          <div
            key={expense.id}
            className="animate-slide-up"
            style={{ animationDelay: `${index * 75}ms` }}
          >
            <ExpenseItem expense={expense} currentUserId={currentUserId} />
          </div>
        ))}
        {sortedExpenses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No expenses yet. Add one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
