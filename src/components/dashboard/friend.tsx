import { ArrowRight } from 'lucide-react';
import { Balance } from '@/types/expense';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatCurrency, getInitials } from '@/lib/format';
import { EmptyState } from './EmptyState';
import { Users } from 'lucide-react';

interface FriendBalanceListProps {
  balances: Balance[];
  onViewAll?: () => void;
  onSettleUp?: (userId: string) => void;
}

export function FriendBalanceList({ balances, onViewAll, onSettleUp }: FriendBalanceListProps) {
  const activeBalances = [...balances]
    .filter((b) => Math.abs(b.amount) > 0.01)
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .slice(0, 5);

  return (
    <div className="expense-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Friend Balances</h3>
        {onViewAll && (
          <Button variant="ghost" size="sm" className="text-primary" onClick={onViewAll}>
            View All
          </Button>
        )}
      </div>

      {activeBalances.length === 0 ? (
        <EmptyState
          icon={Users}
          title="All settled up"
          description="You have no outstanding balances with friends."
        />
      ) : (
        <div className="space-y-3">
          {activeBalances.map((balance, index) => (
            <div
              key={balance.userId}
              className="flex items-center justify-between py-2 animate-slide-up hover:bg-secondary/50 -mx-2 px-2 rounded-lg smooth-transition cursor-pointer"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => onSettleUp?.(balance.userId)}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary">
                    {getInitials(balance.userName)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-foreground">{balance.userName}</p>
                  <p className="text-xs text-muted-foreground">
                    {balance.amount > 0 ? 'owes you' : 'you owe'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'font-semibold',
                    balance.amount > 0 ? 'text-owed' : 'text-owe'
                  )}
                >
                  {balance.amount < 0 && '-'}{formatCurrency(balance.amount)}
                </span>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
