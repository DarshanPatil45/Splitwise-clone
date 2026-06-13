import { Users, ArrowRight } from 'lucide-react';
import { Group } from '@/types/expense';
import { Button } from '@/components/ui/button';

interface GroupCardProps {
  group: Group;
  onClick: () => void;
}

export function GroupCard({ group, onClick }: GroupCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div
      className="expense-card cursor-pointer group hover-lift card-glow border-2 border-border/30 hover:border-primary/30 smooth-transition"
      onClick={onClick}
    >
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center smooth-transition shadow-md group-hover:shadow-lg flex-shrink-0">
          <span className="text-2xl font-bold text-primary">
            {group.name.charAt(0).toUpperCase()}
          </span>
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-foreground truncate text-lg">{group.name}</h4>
          <div className="flex items-center gap-2 mt-2">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">
              {group.members.length} member{group.members.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        
        <div className="text-right flex-shrink-0">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">Total</p>
          <p className="font-bold text-lg text-foreground">
            {formatCurrency(group.totalExpenses)}
          </p>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="opacity-0 group-hover:opacity-100 smooth-transition hover:bg-primary/15 hover:scale-110 flex-shrink-0"
        >
          <ArrowRight className="h-5 w-5 text-primary" />
        </Button>
      </div>
    </div>
  );
}
