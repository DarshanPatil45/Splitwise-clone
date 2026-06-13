import { Receipt, ArrowUpRight, ArrowDownRight, Calendar, Filter } from 'lucide-react';
import { Expense } from '@/types/expense';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface ActivityPageProps {
  expenses: Expense[];
  currentUserId: string;
}

export function ActivityPage({ expenses, currentUserId }: ActivityPageProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(Math.abs(amount));
  };

  const sortedExpenses = [...expenses].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  // Group expenses by date
  const groupedExpenses = sortedExpenses.reduce((groups, expense) => {
    const date = format(expense.createdAt, 'yyyy-MM-dd');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(expense);
    return groups;
  }, {} as Record<string, Expense[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Activity</h1>
          <p className="text-muted-foreground mt-1">Your recent expense activity</p>
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Activity Timeline */}
      <div className="space-y-6">
        {Object.entries(groupedExpenses).map(([date, dayExpenses]) => (
          <div key={date} className="space-y-3">
            {/* Date Header */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <Calendar className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  {format(new Date(date), 'EEEE')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(date), 'MMMM d, yyyy')}
                </p>
              </div>
            </div>

            {/* Day's Expenses */}
            <div className="ml-5 pl-5 border-l-2 border-border space-y-3">
              {dayExpenses.map((expense, index) => {
                const isPaidByMe = expense.paidBy.id === currentUserId;
                const mySplit = expense.splits.find(s => s.userId === currentUserId);
                const myAmount = mySplit?.amount || 0;
                const netAmount = isPaidByMe ? expense.amount - myAmount : -myAmount;

                return (
                  <div
                    key={expense.id}
                    className="expense-card animate-slide-up"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center',
                        netAmount >= 0 ? 'bg-success/10' : 'bg-destructive/10'
                      )}>
                        {netAmount >= 0 ? (
                          <ArrowUpRight className="h-5 w-5 text-success" />
                        ) : (
                          <ArrowDownRight className="h-5 w-5 text-destructive" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium text-foreground">{expense.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {isPaidByMe ? 'You paid' : `${expense.paidBy.name} paid`} {formatCurrency(expense.amount)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={cn(
                              'font-semibold',
                              netAmount > 0 ? 'text-owed' : netAmount < 0 ? 'text-owe' : 'text-muted-foreground'
                            )}>
                              {netAmount > 0 ? '+' : ''}{formatCurrency(netAmount)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {netAmount > 0 ? 'you lent' : 'you borrowed'}
                            </p>
                          </div>
                        </div>
                        
                        {/* Split Details */}
                        <div className="mt-3 pt-3 border-t border-border/50">
                          <p className="text-xs text-muted-foreground mb-2">
                            Split between {expense.splits.length} people
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {expense.splits.slice(0, 3).map((split) => (
                              <span
                                key={split.userId}
                                className="px-2 py-1 rounded-full bg-secondary text-xs text-muted-foreground"
                              >
                                {formatCurrency(split.amount)}
                              </span>
                            ))}
                            {expense.splits.length > 3 && (
                              <span className="px-2 py-1 rounded-full bg-secondary text-xs text-muted-foreground">
                                +{expense.splits.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {expenses.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <Receipt className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No activity yet</h3>
          <p className="text-muted-foreground">Start adding expenses to see your activity</p>
        </div>
      )}
    </div>
  );
}
