import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BalanceCardProps {
  title: string;
  amount: number;
  type: 'positive' | 'negative' | 'neutral';
  subtitle?: string;
}

export function BalanceCard({ title, amount, type, subtitle }: BalanceCardProps) {
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(Math.abs(amount));

  return (
    <div className="expense-card animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p
            className={cn(
              'text-2xl font-bold mt-1',
              type === 'positive' && 'text-owed',
              type === 'negative' && 'text-owe',
              type === 'neutral' && 'text-muted-foreground'
            )}
          >
            {type === 'negative' && '-'}{formattedAmount}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center',
            type === 'positive' && 'bg-success/10',
            type === 'negative' && 'bg-destructive/10',
            type === 'neutral' && 'bg-muted'
          )}
        >
          {type === 'positive' && <ArrowUpRight className="h-5 w-5 text-success" />}
          {type === 'negative' && <ArrowDownRight className="h-5 w-5 text-destructive" />}
          {type === 'neutral' && <Minus className="h-5 w-5 text-muted-foreground" />}
        </div>
      </div>
    </div>
  );
}
