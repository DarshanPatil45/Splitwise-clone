import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useExpenses, useFriendBalances, useGroups, useOverallBalance } from '@/hooks/useAppData';
import { mapApiExpense, mapApiGroup, mapFriendBalance } from '@/lib/expenseMapper';
import { BalanceSummary } from '@/components/dashboard/summery';
import { FriendBalanceList } from '@/components/dashboard/friend';
import { ExpenseList } from '@/components/expences/ExpenseList';
import { GroupList } from '@/components/groups/grplist';
import { AnalyticsChart } from '@/components/dashboard/AnalyticsChart';
import { DashboardSkeleton } from '@/components/dashboard/DashboardSkeleton';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { Receipt } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: balance, isLoading: balanceLoading } = useOverallBalance();
  const { data: friendBalances = [], isLoading: friendsLoading } = useFriendBalances();
  const { data: expenses = [], isLoading: expensesLoading } = useExpenses();
  const { data: groups = [], isLoading: groupsLoading } = useGroups();

  const loading = balanceLoading || friendsLoading || expensesLoading || groupsLoading;

  if (loading) {
    return <DashboardSkeleton />;
  }

  const mappedExpenses = expenses.map(mapApiExpense);
  const mappedGroups = groups.map(mapApiGroup);
  const mappedBalances = friendBalances.map(mapFriendBalance);
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'there';

  return (
    <div className="space-y-8">
      <div className="animate-fade-in">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
          Welcome back, {userName}
        </h1>
        <p className="text-muted-foreground mt-1">
          Here's your real-time expense summary
        </p>
      </div>

      {balance && (
        <BalanceSummary
          totalOwed={balance.totalOwed}
          totalOwe={balance.totalOwe}
          netBalance={balance.netBalance}
          friendCount={mappedBalances.filter((b) => b.amount !== 0).length}
        />
      )}

      <AnalyticsChart expenses={mappedExpenses} />

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <FriendBalanceList
            balances={mappedBalances}
            onViewAll={() => navigate('/friends')}
            onSettleUp={(userId) => navigate(`/settle-up?with=${userId}`)}
          />
          <GroupList
            groups={mappedGroups}
            onGroupClick={(id) => navigate(`/groups/${id}`)}
            onAddGroup={() => navigate('/groups')}
          />
        </div>

        <div>
          {mappedExpenses.length > 0 ? (
            <ExpenseList
              expenses={mappedExpenses.slice(0, 8)}
              currentUserId={user?.id || ''}
              title="Recent Expenses"
            />
          ) : (
            <div className="expense-card">
              <EmptyState
                icon={Receipt}
                title="No expenses yet"
                description="Add your first expense to start tracking shared costs with friends and groups."
                actionLabel="Add Expense"
                onAction={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
