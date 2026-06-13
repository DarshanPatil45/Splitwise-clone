import { useNavigate } from 'react-router-dom';
import { 
    Utensils, 
    Car, 
    Zap, 
    Film, 
    ShoppingBag, 
    Home, 
    Plane, 
    MoreHorizontal 
  } from 'lucide-react';
  import { Expense, ExpenseCategory } from '@/types/expense';
  import { cn } from '@/lib/utils';
  import { format } from 'date-fns';
  
  interface ExpenseItemProps {
    expense: Expense;
    currentUserId: string;
  }
  
  const categoryIcons: Record<ExpenseCategory, typeof Utensils> = {
    food: Utensils,
    transport: Car,
    utilities: Zap,
    entertainment: Film,
    shopping: ShoppingBag,
    rent: Home,
    travel: Plane,
    other: MoreHorizontal,
  };
  
  const categoryColors: Record<ExpenseCategory, string> = {
    food: 'bg-orange-100 text-orange-600',
    transport: 'bg-blue-100 text-blue-600',
    utilities: 'bg-yellow-100 text-yellow-600',
    entertainment: 'bg-purple-100 text-purple-600',
    shopping: 'bg-pink-100 text-pink-600',
    rent: 'bg-green-100 text-green-600',
    travel: 'bg-cyan-100 text-cyan-600',
    other: 'bg-gray-100 text-gray-600',
  };
  
  export function ExpenseItem({ expense, currentUserId }: ExpenseItemProps) {
    const navigate = useNavigate();
    const Icon = categoryIcons[expense.category];
    const colorClass = categoryColors[expense.category];
    
    const isPaidByMe = expense.paidBy.id === currentUserId;
    const mySplit = expense.splits.find(s => s.userId === currentUserId);
    const myAmount = mySplit?.amount || 0;
    
    // If I paid, I'm owed the total minus my share
    // If someone else paid, I owe my share
    const netAmount = isPaidByMe 
      ? expense.amount - myAmount 
      : -myAmount;
  
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
      }).format(Math.abs(amount));
    };
  
    return (
      <div
        className="expense-card flex items-center gap-4 hover-lift cursor-pointer"
        onClick={() => navigate(`/expenses/${expense.id}`)}
      >
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', colorClass)}>
          <Icon className="h-6 w-6" />
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">{expense.description}</p>
          <p className="text-sm text-muted-foreground">
            {isPaidByMe ? 'You paid' : `${expense.paidBy.name} paid`} {formatCurrency(expense.amount)}
          </p>
        </div>
        
        <div className="text-right">
          <p
            className={cn(
              'font-semibold',
              netAmount > 0 ? 'text-owed' : netAmount < 0 ? 'text-owe' : 'text-muted-foreground'
            )}
          >
            {netAmount === 0 ? 'Settled' : (
              <>
                {netAmount < 0 && '-'}{formatCurrency(netAmount)}
              </>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {netAmount > 0 ? 'you lent' : netAmount < 0 ? 'you borrowed' : ''}
          </p>
        </div>
        
        <div className="text-xs text-muted-foreground">
          {format(expense.createdAt, 'MMM d')}
        </div>
      </div>
    );
  }