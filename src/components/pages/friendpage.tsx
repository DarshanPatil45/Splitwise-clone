import { UserPlus, ArrowRight, Send, Mail } from 'lucide-react';
import { Balance } from '@/types/expense';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface FriendsPageProps {
  balances: Balance[];
}

export function FriendsPage({ balances }: FriendsPageProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(Math.abs(amount));
  };

  const totalOwed = balances.filter(b => b.amount > 0).reduce((sum, b) => sum + b.amount, 0);
  const totalOwe = Math.abs(balances.filter(b => b.amount < 0).reduce((sum, b) => sum + b.amount, 0));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Friends</h1>
          <p className="text-muted-foreground mt-1">Manage friends and settle balances</p>
        </div>
        <Button className="bg-primary text-primary-foreground">
          <UserPlus className="h-4 w-4 mr-2" />
          Add Friend
        </Button>
      </div>

      {/* Invite Card */}
      <div className="expense-card bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground">Invite friends to Splitwise</h3>
            <p className="text-sm text-muted-foreground">Share expenses easily with your friends</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Input placeholder="Enter email" className="flex-1 sm:w-64" />
            <Button className="bg-primary text-primary-foreground">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="expense-card">
          <p className="text-sm text-muted-foreground mb-1">Friends owe you</p>
          <p className="text-2xl font-bold text-owed">{formatCurrency(totalOwed)}</p>
          <p className="text-xs text-muted-foreground mt-1">
            from {balances.filter(b => b.amount > 0).length} friends
          </p>
        </div>
        <div className="expense-card">
          <p className="text-sm text-muted-foreground mb-1">You owe friends</p>
          <p className="text-2xl font-bold text-owe">{formatCurrency(totalOwe)}</p>
          <p className="text-xs text-muted-foreground mt-1">
            to {balances.filter(b => b.amount < 0).length} friends
          </p>
        </div>
      </div>

      {/* Friends List */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">All Friends</h3>
        {balances.map((balance, index) => (
          <div
            key={balance.userId}
            className="expense-card flex items-center gap-4 animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <span className="text-lg font-semibold text-primary">
                {balance.userName.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground">{balance.userName}</p>
              <p className="text-sm text-muted-foreground">
                {balance.amount > 0 
                  ? `owes you ${formatCurrency(balance.amount)}`
                  : balance.amount < 0
                    ? `you owe ${formatCurrency(balance.amount)}`
                    : 'settled up'
                }
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  'text-lg font-bold',
                  balance.amount > 0 ? 'text-owed' : balance.amount < 0 ? 'text-owe' : 'text-muted-foreground'
                )}
              >
                {balance.amount !== 0 && (balance.amount < 0 ? '-' : '+')}{formatCurrency(balance.amount)}
              </span>
              {balance.amount !== 0 && (
                <Button variant="outline" size="sm" className="text-primary border-primary/30">
                  {balance.amount > 0 ? 'Remind' : 'Settle Up'}
                </Button>
              )}
              <Button variant="ghost" size="icon">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
