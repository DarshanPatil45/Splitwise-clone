import { Home, Users, Plus, User, Activity } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface MobileNavProps {
  onAddExpense: () => void;
}

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/groups', label: 'Groups', icon: Users },
  { to: 'add', label: 'Add', icon: Plus, isAction: true },
  { to: '/activity', label: 'Activity', icon: Activity },
  { to: '/settings', label: 'Account', icon: User },
];

export function MobileNav({ onAddExpense }: MobileNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border lg:hidden z-50">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) =>
          item.isAction ? (
            <button
              key={item.to}
              onClick={onAddExpense}
              className="flex flex-col items-center justify-center w-full h-full"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center -mt-8 shadow-lg shadow-primary/30 hover:scale-105 smooth-transition">
                <Plus className="h-7 w-7 text-primary-foreground" />
              </div>
            </button>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center w-full h-full smooth-transition relative',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn('h-5 w-5', isActive && 'scale-110')} />
                  <span className={cn('text-[10px] mt-1 font-medium', isActive && 'font-semibold')}>
                    {item.label}
                  </span>
                  {isActive && (
                    <div className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
                  )}
                </>
              )}
            </NavLink>
          )
        )}
      </div>
    </nav>
  );
}
