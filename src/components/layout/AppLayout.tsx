import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/side';
import { MobileNav } from '@/components/layout/mobile';
import { CommandPalette } from '@/components/search/CommandPalette';
import { AddExpenseForm } from '@/components/expenses/AddExpenseForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useGroups, useRealtimeSync } from '@/hooks/useAppData';
import { mapApiGroup } from '@/lib/expenseMapper';

export function AppLayout() {
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const navigate = useNavigate();
  const { data: groups = [] } = useGroups();

  useRealtimeSync();

  const mappedGroups = groups.map(mapApiGroup);

  const handleAddGroup = () => {
    navigate('/groups');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        onAddExpense={() => setIsAddExpenseOpen(true)}
        onSearchOpen={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
      />

      <div className="flex">
        <Sidebar groups={mappedGroups} onAddGroup={handleAddGroup} />

        <main className="flex-1 p-4 lg:p-8 pb-24 lg:pb-8">
          <div className="max-w-5xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileNav onAddExpense={() => setIsAddExpenseOpen(true)} />

      <CommandPalette onAddExpense={() => setIsAddExpenseOpen(true)} />

      <Dialog open={isAddExpenseOpen} onOpenChange={setIsAddExpenseOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Expense</DialogTitle>
          </DialogHeader>
          <AddExpenseForm
            onSuccess={() => setIsAddExpenseOpen(false)}
            onCancel={() => setIsAddExpenseOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
