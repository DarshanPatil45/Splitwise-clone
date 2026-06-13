import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Plus, Users, Receipt, IndianRupee } from 'lucide-react';
import { useGroupExpenses } from '@/hooks/useAppData';
import { groupService } from '@/services/api/groups';
import { mapApiExpense } from '@/lib/expenseMapper';
import { useAuth } from '@/hooks/useAuth';
import { AddExpenseForm } from '@/components/expenses/AddExpenseForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ExpenseList } from '@/components/expences/ExpenseList';
import { PageSkeleton } from '@/components/dashboard/DashboardSkeleton';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { formatCurrency, getInitials } from '@/lib/format';
import { queryKeys } from '@/hooks/useAppData';
import { useQuery } from '@tanstack/react-query';

export default function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showAddExpense, setShowAddExpense] = useState(false);

  const { data: group, isLoading: groupLoading, error: groupError } = useQuery({
    queryKey: ['group', id],
    queryFn: () => groupService.getGroupById(id!),
    enabled: !!id,
  });

  const { data: expenses = [], isLoading: expensesLoading } = useGroupExpenses(id || '');

  const loading = groupLoading || expensesLoading;
  const members = group?.members || [];
  const mappedExpenses = expenses.map(mapApiExpense);
  const totalAmount = mappedExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleExpenseAdded = () => {
    setShowAddExpense(false);
    queryClient.invalidateQueries({ queryKey: queryKeys.groupExpenses(id!) });
    queryClient.invalidateQueries({ queryKey: queryKeys.expenses });
  };

  if (loading) return <PageSkeleton />;

  if (groupError || !group) {
    return (
      <EmptyState
        icon={Users}
        title="Group not found"
        description="This group may have been deleted or you don't have access."
        actionLabel="Back to Groups"
        onAction={() => navigate('/groups')}
      />
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between expense-card">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/groups')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground text-xl font-bold">
            {group.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{group.name}</h1>
            {group.description && (
              <p className="text-muted-foreground mt-0.5">{group.description}</p>
            )}
          </div>
        </div>
        <Button onClick={() => setShowAddExpense(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Expense
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="expense-card border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Members</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{members.length}</div>
          </CardContent>
        </Card>
        <Card className="expense-card border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Expenses</CardTitle>
            <Receipt className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{mappedExpenses.length}</div>
          </CardContent>
        </Card>
        <Card className="expense-card border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
            <IndianRupee className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(totalAmount, true)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="expense-card">
        <h3 className="font-semibold text-foreground mb-4">Members</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {members.map((member: any) => (
            <div
              key={member.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary smooth-transition"
            >
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                {getInitials(member.user?.full_name || 'U')}
              </div>
              <span className="font-medium text-foreground">
                {member.user?.full_name || 'Unknown User'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {mappedExpenses.length > 0 ? (
        <ExpenseList
          expenses={mappedExpenses}
          currentUserId={user?.id || ''}
          title="Group Expenses"
        />
      ) : (
        <div className="expense-card">
          <EmptyState
            icon={Receipt}
            title="No expenses yet"
            description="Add the first expense for this group to start tracking."
            actionLabel="Add Expense"
            onAction={() => setShowAddExpense(true)}
          />
        </div>
      )}

      <Dialog open={showAddExpense} onOpenChange={setShowAddExpense}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Expense to {group.name}</DialogTitle>
          </DialogHeader>
          <AddExpenseForm
            groupId={group.id}
            onSuccess={handleExpenseAdded}
            onCancel={() => setShowAddExpense(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
