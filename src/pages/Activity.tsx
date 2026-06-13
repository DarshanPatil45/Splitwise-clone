import { useState, useMemo } from 'react';
import { useActivity, useExpenses } from '@/hooks/useAppData';
import { mapApiExpense } from '@/lib/expenseMapper';
import { activityService } from '@/services/api/activity';
import { useAuth } from '@/hooks/useAuth';
import { PageSkeleton } from '@/components/dashboard/DashboardSkeleton';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity, Filter, Search } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';

const ActivityPage = () => {
  const { user } = useAuth();
  const { data: activityLogs = [], isLoading: activityLoading } = useActivity(100);
  const { data: expenses = [], isLoading: expensesLoading } = useExpenses();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const mappedExpenses = useMemo(() => expenses.map(mapApiExpense), [expenses]);

  const filteredExpenses = useMemo(() => {
    return mappedExpenses.filter((e) => {
      const matchesSearch = e.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || e.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [mappedExpenses, search, categoryFilter]);

  const groupedExpenses = useMemo(() => {
    return filteredExpenses.reduce((groups, expense) => {
      const date = format(expense.createdAt, 'yyyy-MM-dd');
      if (!groups[date]) groups[date] = [];
      groups[date].push(expense);
      return groups;
    }, {} as Record<string, typeof filteredExpenses>);
  }, [filteredExpenses]);

  if (activityLoading || expensesLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Activity</h1>
          <p className="text-muted-foreground mt-1">Expenses and recent actions</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="food">Food</SelectItem>
            <SelectItem value="transport">Transport</SelectItem>
            <SelectItem value="shopping">Shopping</SelectItem>
            <SelectItem value="entertainment">Entertainment</SelectItem>
            <SelectItem value="rent">Rent</SelectItem>
            <SelectItem value="travel">Travel</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {activityLogs.length > 0 && (
        <div className="expense-card">
          <h3 className="font-semibold text-foreground mb-4">Recent Actions</h3>
          <div className="space-y-3">
            {activityLogs.slice(0, 5).map((log: any) => (
              <div key={log.id} className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Activity className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-foreground">{activityService.formatActivity(log)}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(log.created_at), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {Object.keys(groupedExpenses).length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity found"
          description="Try adjusting your filters or add a new expense."
        />
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedExpenses).map(([date, dayExpenses]) => (
            <div key={date} className="space-y-3">
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                {format(new Date(date), 'EEEE, MMM d')}
              </p>
              <div className="space-y-2">
                {dayExpenses.map((expense) => {
                  const isPaidByMe = expense.paidBy.id === user?.id;
                  const mySplit = expense.splits.find((s) => s.userId === user?.id);
                  const myAmount = mySplit?.amount || 0;
                  const netAmount = isPaidByMe ? expense.amount - myAmount : -myAmount;

                  return (
                    <div key={expense.id} className="expense-card flex items-center justify-between hover-lift">
                      <div>
                        <p className="font-medium text-foreground">{expense.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {isPaidByMe ? 'You paid' : `${expense.paidBy.name} paid`}{' '}
                          {formatCurrency(expense.amount)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'font-semibold text-sm',
                          netAmount > 0 ? 'text-owed' : netAmount < 0 ? 'text-owe' : 'text-muted-foreground'
                        )}
                      >
                        {netAmount === 0 ? 'settled' : formatCurrency(netAmount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActivityPage;
